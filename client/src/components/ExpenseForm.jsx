
import { useState } from 'react'
import { Plus } from 'lucide-react'

function ExpenseForm({ members, onAddExpense, onClose }) {
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [paidBy, setPaidBy] = useState(members[0]?.name || '')

  async function handleSubmit(e) {
    e.preventDefault()

    if (!description.trim() || !amount || Number(amount) <= 0 || !paidBy) {
      return
    }

    try {
      await onAddExpense({
        description: description.trim(),
        amount: Number(amount),
        paidBy,
        date: new Date().toISOString(),
      })

      setDescription('')
      setAmount('')
      setPaidBy(members[0]?.name || '')
      onClose?.()
    } catch (error) {
      alert(error.message || 'Failed to add expense')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className="mb-2 block text-sm text-gray-300">
          Expense description
        </label>
        <input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="e.g. Dinner, groceries..."
          maxLength={80}
          required
          className="w-full rounded-xl border border-white/10 bg-[#080D0B] px-4 py-3 text-white outline-none transition focus:border-emerald-400"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm text-gray-300">
          Amount (₹)
        </label>
        <input
          type="number"
          min="0.01"
          step="0.01"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="Enter amount"
          required
          className="w-full rounded-xl border border-white/10 bg-[#080D0B] px-4 py-3 text-white outline-none transition focus:border-emerald-400"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm text-gray-300">
          Who paid?
        </label>
        <select
          value={paidBy}
          onChange={(e) => setPaidBy(e.target.value)}
          required
          className="w-full rounded-xl border border-white/10 bg-[#080D0B] px-4 py-3 text-white outline-none focus:border-emerald-400"
        >
          {members.map((member) => (
            <option key={member.id} value={member.name}>
              {member.name}
            </option>
          ))}
        </select>
      </div>

      <button
        type="submit"
        disabled={!members.length}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-400 py-3 font-semibold text-black transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Plus size={18} />
        Add expense
      </button>
    </form>
  )
}

export default ExpenseForm
