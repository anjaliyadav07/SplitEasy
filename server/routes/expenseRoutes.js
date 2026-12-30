const express = require("express");
const mongoose = require("mongoose");
const Expense = require("../models/Expense");
const Group = require("../models/Group");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router({ mergeParams: true });

// Protect all expense routes
router.use(authMiddleware);

// Check group ownership
const checkGroupOwnership = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.groupId)) {
      return res.status(404).json({ message: "Group not found." });
    }

    const group = await Group.findOne({
      _id: req.params.groupId,
      owner: req.user.id,
    });

    if (!group) {
      return res.status(404).json({ message: "Group not found." });
    }

    req.group = group;
    next();
  } catch (error) {
    res.status(500).json({ message: "Could not verify group." });
  }
};

router.use(checkGroupOwnership);

// Get all expenses of a group
router.get("/", async (req, res) => {
  try {
    const expenses = await Expense.find({
      group: req.group._id,
    }).sort({ date: -1 });

    res.status(200).json(expenses);
  } catch (error) {
    res.status(500).json({ message: "Could not fetch expenses." });
  }
});

// Add an expense
router.post("/", async (req, res) => {
  try {
    const { description, amount, paidBy } = req.body;

    if (
      typeof description !== "string" ||
      !description.trim() ||
      typeof amount !== "number" ||
      !Number.isFinite(amount) ||
      amount <= 0 ||
      typeof paidBy !== "string" ||
      !paidBy.trim()
    ) {
      return res.status(400).json({
        message: "Enter a valid description, amount and payer.",
      });
    }

    const isMember = req.group.members.some(
      member => member.toLowerCase() === paidBy.trim().toLowerCase()
    );

    if (!isMember) {
      return res.status(400).json({
        message: "Payer must be a member of this group.",
      });
    }

    const expense = await Expense.create({
      description: description.trim(),
      amount,
      paidBy: paidBy.trim(),
      group: req.group._id,
    });

    res.status(201).json(expense);
  } catch (error) {
    res.status(500).json({ message: "Could not create expense." });
  }
});

// Update an expense
router.put("/:expenseId", async (req, res) => {
  try {
    const { description, amount, paidBy } = req.body;

    if (
      typeof description !== "string" ||
      !description.trim() ||
      typeof amount !== "number" ||
      !Number.isFinite(amount) ||
      amount <= 0 ||
      typeof paidBy !== "string" ||
      !paidBy.trim()
    ) {
      return res.status(400).json({
        message: "Enter a valid description, amount and payer.",
      });
    }

    const isMember = req.group.members.some(
      member => member.toLowerCase() === paidBy.trim().toLowerCase()
    );

    if (!isMember) {
      return res.status(400).json({
        message: "Payer must be a member of this group.",
      });
    }

    const expense = await Expense.findOneAndUpdate(
      {
        _id: req.params.expenseId,
        group: req.group._id,
      },
      {
        description: description.trim(),
        amount,
        paidBy: paidBy.trim(),
      },
      { new: true, runValidators: true }
    );

    if (!expense) {
      return res.status(404).json({ message: "Expense not found." });
    }

    res.status(200).json(expense);
  } catch (error) {
    res.status(500).json({ message: "Could not update expense." });
  }
});

// Delete an expense
router.delete("/:expenseId", async (req, res) => {
  try {
    const expense = await Expense.findOneAndDelete({
      _id: req.params.expenseId,
      group: req.group._id,
    });

    if (!expense) {
      return res.status(404).json({ message: "Expense not found." });
    }

    res.status(200).json({
      message: "Expense deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({ message: "Could not delete expense." });
  }
});

module.exports = router;