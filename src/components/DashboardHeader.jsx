
import { Bell, Search, Plus } from 'lucide-react'

function DashboardHeader({ onAddExpense, userName, groupName }) {
  return (
    <header className="flex flex-col justify-between gap-5 border-b border-white/6 pb-7 sm:flex-row sm:items-center">

      <div>
        <p className="text-sm text-gray-500">
          {groupName} · Group overview
        </p>

        <h2 className="mt-2 text-2xl font-bold tracking-tight text-white md:text-3xl">
          Welcome back, {userName || 'there'}
          <span className="text-emerald-400">.</span>
        </h2>

        <p className="mt-2 text-sm text-gray-400">
          Here's what's happening with your expenses.
        </p>
      </div>

      <div className="flex items-center gap-3">
        <button
          className="rounded-xl border border-white/10 p-3 text-gray-400 hover:bg-white/5"
          aria-label="Search"
        >
          <Search size={19} />
        </button>

        <button
          className="rounded-xl border border-white/10 p-3 text-gray-400 hover:bg-white/5"
          aria-label="Notifications"
        >
          <Bell size={19} />
        </button>

        <button
          onClick={onAddExpense}
          className="flex items-center gap-2 rounded-xl bg-emerald-400 px-4 py-3 text-sm font-semibold text-black transition hover:bg-emerald-300"
        >
          <Plus size={18} />
          Add expense
        </button>
      </div>

    </header>
  )
}

export default DashboardHeader
