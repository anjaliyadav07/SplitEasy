const express = require("express");
const Group = require("../models/Group");
const Expense = require("../models/Expense");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Protect all group routes
router.use(authMiddleware);

// Get logged-in user's groups
router.get("/", async (req, res) => {
  try {
    const groups = await Group.find({
      owner: req.user.id,
    }).sort({ createdAt: -1 });

    res.status(200).json(groups);
  } catch (error) {
    res.status(500).json({ message: "Could not fetch groups." });
  }
});

// Create a group
router.post("/", async (req, res) => {
  try {
    const { name, members } = req.body;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      !Array.isArray(members) ||
      members.length < 2 ||
      members.length > 6 ||
      members.some(member => typeof member !== "string" || !member.trim())
    ) {
      return res.status(400).json({
        message: "Enter a group name and 2–6 valid member names.",
      });
    }

    const cleanMembers = members.map(member => member.trim());

    const uniqueMembers = new Set(
      cleanMembers.map(member => member.toLowerCase())
    );

    if (uniqueMembers.size !== cleanMembers.length) {
      return res.status(400).json({
        message: "Member names must be unique.",
      });
    }

    const group = await Group.create({
      name: name.trim(),
      members: cleanMembers,
      owner: req.user.id,
    });

    res.status(201).json(group);
  } catch (error) {
    res.status(500).json({ message: "Could not create group." });
  }
});

// Delete a group and its expenses
router.delete("/:id", async (req, res) => {
  try {
    const group = await Group.findOne({
      _id: req.params.id,
      owner: req.user.id,
    });

    if (!group) {
      return res.status(404).json({ message: "Group not found." });
    }

    await Expense.deleteMany({ group: group._id });
    await group.deleteOne();

    res.status(200).json({
      message: "Group and its expenses deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({ message: "Could not delete group." });
  }
});

module.exports = router;