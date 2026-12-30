
const express = require("express");
const router = express.Router();

const Expense = require("../models/Expense");
const Person = require("../models/Person");

// GET all expenses (newest first)
router.get("/", async (req, res) => {
  try {
    const expenses = await Expense.find().sort({ date: -1 });
    res.status(200).json(expenses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST a new expense
router.post("/", async (req, res) => {
  try {
    const { description, amount, paidBy } = req.body;

    if (!description || !description.trim()) {
      return res.status(400).json({
        message: "Expense description is required"
      });
    }

    if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
      return res.status(400).json({
        message: "Amount must be greater than 0"
      });
    }

    const person = await Person.findOne({ name: paidBy });

    if (!person) {
      return res.status(400).json({
        message: "Unknown person. Add the person first."
      });
    }

    const expense = await Expense.create({
      description: description.trim(),
      amount: Number(amount),
      paidBy: person.name
    });

    res.status(201).json(expense);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT edit an expense
router.put("/:id", async (req, res) => {
  try {
    const { description, amount, paidBy } = req.body;

    if (
      description !== undefined &&
      (typeof description !== "string" || !description.trim())
    ) {
      return res.status(400).json({
        message: "Description cannot be empty"
      });
    }

    if (
      amount !== undefined &&
      (!Number.isFinite(Number(amount)) || Number(amount) <= 0)
    ) {
      return res.status(400).json({
        message: "Amount must be greater than 0"
      });
    }

    if (paidBy !== undefined) {
      const person = await Person.findOne({ name: paidBy });

      if (!person) {
        return res.status(400).json({
          message: "Unknown person"
        });
      }
    }

    const updates = {};
    if (description !== undefined) updates.description = description.trim();
    if (amount !== undefined) updates.amount = Number(amount);
    if (paidBy !== undefined) updates.paidBy = paidBy;

    const expense = await Expense.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    if (!expense) {
      return res.status(404).json({
        message: "Expense not found"
      });
    }

    res.status(200).json(expense);
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ message: "Invalid expense ID" });
    }
    res.status(500).json({ message: error.message });
  }
});

// DELETE an expense
router.delete("/:id", async (req, res) => {
  try {
    const expense = await Expense.findByIdAndDelete(req.params.id);

    if (!expense) {
      return res.status(404).json({
        message: "Expense not found"
      });
    }

    res.status(200).json({
      message: "Expense deleted successfully"
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ message: "Invalid expense ID" });
    }
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
