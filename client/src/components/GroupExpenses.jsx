
import { useEffect, useState } from "react";
import {
  getExpenses,
  addExpense,
  updateExpense,
  deleteExpense,
} from "../api/api";

function GroupExpenses({ group }) {
  const [expenses, setExpenses] = useState([]);
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [paidBy, setPaidBy] = useState(group.members[0] || "");
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchExpenses = async () => {
    try {
      const response = await getExpenses(group._id);
      setExpenses(response.data);
      setError("");
    } catch (err) {
      setError("Unable to load expenses.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, [group._id]);

  const resetForm = () => {
    setDescription("");
    setAmount("");
    setPaidBy(group.members[0] || "");
    setEditingId(null);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const expenseData = {
      description: description.trim(),
      amount: Number(amount),
      paidBy,
    };

    if (
      !expenseData.description ||
      !Number.isFinite(expenseData.amount) ||
      expenseData.amount <= 0 ||
      !expenseData.paidBy
    ) {
      setError("Please enter valid expense details.");
      return;
    }

    setSaving(true);

    try {
      if (editingId) {
        await updateExpense(group._id, editingId, expenseData);
      } else {
        await addExpense(group._id, expenseData);
      }

      resetForm();
      await fetchExpenses();
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not save expense."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (expense) => {
    setEditingId(expense._id);
    setDescription(expense.description);
    setAmount(String(expense.amount));
    setPaidBy(expense.paidBy);
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleDeleteExpense = async (expenseId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this expense?"
    );

    if (!confirmed) return;

    try {
      await deleteExpense(group._id, expenseId);

      setExpenses((previous) =>
        previous.filter((expense) => expense._id !== expenseId)
      );

      if (editingId === expenseId) {
        resetForm();
      }
    } catch (err) {
      setError("Could not delete expense.");
    }
  };

  const totalSpent = expenses.reduce(
    (total, expense) => total + expense.amount,
    0
  );

  return (
    <div className="max-w-5xl mx-auto mt-10">

      {/* Group Header */}
      <div>
        <h2 className="text-3xl font-bold">{group.name}</h2>

        <p className="text-gray-400 mt-2">
          Members: {group.members.join(", ")}
        </p>
      </div>

      {/* Total Spending */}
      <div className="bg-[#151515] border border-gray-800 rounded-xl p-6 mt-8">
        <p className="text-gray-400">Total Group Spending</p>

        <h3 className="text-3xl font-bold text-emerald-400 mt-2">
          ₹{totalSpent.toFixed(2)}
        </h3>

        <p className="text-gray-500 text-sm mt-2">
          {expenses.length} expense(s) recorded
        </p>
      </div>

      {/* Add / Edit Expense Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-[#151515] border border-gray-800 rounded-xl p-6 mt-8 space-y-4"
      >
        <h3 className="text-xl font-semibold">
          {editingId ? "Edit Expense" : "Add Expense"}
        </h3>

        <input
          type="text"
          placeholder="Expense description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
          className="w-full bg-[#222] border border-gray-700 rounded-lg p-3 text-white outline-none focus:border-emerald-400"
        />

        <input
          type="number"
          placeholder="Amount in ₹"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          min="0.01"
          step="0.01"
          required
          className="w-full bg-[#222] border border-gray-700 rounded-lg p-3 text-white outline-none focus:border-emerald-400"
        />

        <select
          value={paidBy}
          onChange={(e) => setPaidBy(e.target.value)}
          className="w-full bg-[#222] border border-gray-700 rounded-lg p-3 text-white outline-none focus:border-emerald-400"
        >
          {group.members.map((member) => (
            <option key={member} value={member}>
              Paid by {member}
            </option>
          ))}
        </select>

        {error && (
          <p className="text-red-400 text-sm">{error}</p>
        )}

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={saving}
            className="bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-black font-semibold px-6 py-3 rounded-lg"
          >
            {saving
              ? "Saving..."
              : editingId
              ? "Update Expense"
              : "Add Expense"}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="border border-gray-700 text-gray-300 px-6 py-3 rounded-lg hover:bg-gray-800"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {/* Expense History */}
      <div className="mt-10">
        <h3 className="text-2xl font-bold mb-5">
          Expense History
        </h3>

        {loading ? (
          <p className="text-gray-400">Loading expenses...</p>
        ) : expenses.length === 0 ? (
          <p className="text-gray-500 text-center py-8">
            No expenses added yet. Add your first expense!
          </p>
        ) : (
          <div className="space-y-4">
            {expenses.map((expense) => (
              <div
                key={expense._id}
                className="bg-[#151515] border border-gray-800 rounded-xl p-5 flex justify-between items-center gap-4"
              >
                <div>
                  <h4 className="font-semibold text-lg">
                    {expense.description}
                  </h4>

                  <p className="text-gray-400 text-sm mt-1">
                    Paid by {expense.paidBy}
                  </p>

                  <p className="text-emerald-400 font-semibold mt-2">
                    ₹{expense.amount.toFixed(2)}
                  </p>

                  <p className="text-gray-500 text-xs mt-1">
                    {new Date(expense.date).toLocaleDateString()}
                  </p>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => handleEdit(expense)}
                    className="text-emerald-400 hover:text-emerald-300 text-sm"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() =>
                      handleDeleteExpense(expense._id)
                    }
                    className="text-red-400 hover:text-red-300 text-sm"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default GroupExpenses;
