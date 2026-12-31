
const express = require("express");
const mongoose = require("mongoose");

const router = express.Router();

const Group = require("../models/Group");
const Expense = require("../models/Expense");

const authMiddleware = require("../middleware/authMiddleware");

const {
  calculateSettlements,
} = require("../utils/settlements");

// Protect all group routes
router.use(authMiddleware);

// ========================================
// CREATE GROUP
// POST /api/groups
// ========================================
router.post("/", async (req, res) => {
  try {
    const { name, members } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: "Group name is required.",
      });
    }

    const group = await Group.create({
      name: name.trim(),
      owner: req.user.id,
      members: Array.isArray(members) ? members : [],
    });

    return res.status(201).json(group);
  } catch (error) {
    console.error("Create group error:", error);

    return res.status(500).json({
      message: "Unable to create group.",
    });
  }
});

// ========================================
// GET ALL USER GROUPS
// GET /api/groups
// ========================================
router.get("/", async (req, res) => {
  try {
    const groups = await Group.find({
      owner: req.user.id,
    }).sort({ createdAt: -1 });

    return res.status(200).json(groups);
  } catch (error) {
    console.error("Get groups error:", error);

    return res.status(500).json({
      message: "Unable to fetch groups.",
    });
  }
});

// ========================================
// GET SINGLE GROUP
// GET /api/groups/:id
// ========================================
router.get("/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid group ID.",
      });
    }

    const group = await Group.findOne({
      _id: req.params.id,
      owner: req.user.id,
    });

    if (!group) {
      return res.status(404).json({
        message: "Group not found.",
      });
    }

    return res.status(200).json(group);
  } catch (error) {
    console.error("Get group error:", error);

    return res.status(500).json({
      message: "Unable to fetch group.",
    });
  }
});

// ========================================
// ADD MEMBER
// POST /api/groups/:id/members
// ========================================
router.post("/:id/members", async (req, res) => {
  try {
    const { name } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: "Member name is required.",
      });
    }

    const group = await Group.findOne({
      _id: req.params.id,
      owner: req.user.id,
    });

    if (!group) {
      return res.status(404).json({
        message: "Group not found.",
      });
    }

    const memberName = name.trim();

    if (
      group.members.some(
        (member) =>
          member.toLowerCase() === memberName.toLowerCase()
      )
    ) {
      return res.status(409).json({
        message: "Member already exists.",
      });
    }

    group.members.push(memberName);

    await group.save();

    return res.status(200).json(group);
  } catch (error) {
    console.error("Add member error:", error);

    return res.status(500).json({
      message: "Unable to add member.",
    });
  }
});

// ========================================
// REMOVE MEMBER
// DELETE /api/groups/:id/members
// ========================================
router.delete("/:id/members", async (req, res) => {
  try {
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({
        message: "Member name is required.",
      });
    }

    const group = await Group.findOne({
      _id: req.params.id,
      owner: req.user.id,
    });

    if (!group) {
      return res.status(404).json({
        message: "Group not found.",
      });
    }

    const memberExists = group.members.some(
      (member) => member === name
    );

    if (!memberExists) {
      return res.status(404).json({
        message: "Member not found.",
      });
    }

    // Prevent removing members who have paid expenses.
    const hasExpenses = await Expense.exists({
      group: group._id,
      paidBy: name,
    });

    if (hasExpenses) {
      return res.status(400).json({
        message: "Cannot remove a member who has recorded expenses.",
      });
    }

    group.members = group.members.filter(
      (member) => member !== name
    );

    await group.save();

    return res.status(200).json(group);
  } catch (error) {
    console.error("Remove member error:", error);

    return res.status(500).json({
      message: "Unable to remove member.",
    });
  }
});

// ========================================
// GET GROUP SETTLEMENTS
// GET /api/groups/:id/settlements
// ========================================
router.get("/:id/settlements", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid group ID.",
      });
    }

    const group = await Group.findOne({
      _id: req.params.id,
      owner: req.user.id,
    });

    if (!group) {
      return res.status(404).json({
        message: "Group not found.",
      });
    }

    const expenses = await Expense.find({
      group: group._id,
    });

    const members = group.members || [];

    const totalCents = expenses.reduce(
      (total, expense) =>
        total +
        Math.round(
          (Number(expense.amount) + Number.EPSILON) * 100
        ),
      0
    );

    const memberCount = members.length;

    const baseShare = memberCount
      ? Math.floor(totalCents / memberCount)
      : 0;

    const remainder = memberCount
      ? totalCents % memberCount
      : 0;

    const balances = members.map((name, index) => {
      const totalPaid = expenses
        .filter((expense) => expense.paidBy === name)
        .reduce(
          (total, expense) =>
            total +
            Math.round(
              (Number(expense.amount) + Number.EPSILON) * 100
            ),
          0
        );

      const share = baseShare + (index < remainder ? 1 : 0);

      const balance = totalPaid - share;

      return {
        name,
        totalPaid: Number((totalPaid / 100).toFixed(2)),
        equalShare: Number((share / 100).toFixed(2)),
        balance: Number((balance / 100).toFixed(2)),
        isOwed: balance > 0,
        owes: balance < 0,
      };
    });

    const settlements = calculateSettlements(
      members,
      expenses
    );

    return res.status(200).json({
      group: {
        id: group._id,
        name: group.name,
      },
      totalExpenses: Number((totalCents / 100).toFixed(2)),
      equalShare: memberCount
        ? Number(
            (totalCents / 100 / memberCount).toFixed(2)
          )
        : 0,
      memberCount,
      balances,
      settlements,
    });
  } catch (error) {
    console.error("Get settlements error:", error);

    return res.status(500).json({
      message: "Unable to calculate group settlements.",
    });
  }
});

module.exports = router;
