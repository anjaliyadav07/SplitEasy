
import { useState } from 'react'
import { Plus } from 'lucide-react'
import DashboardLayout from '../layouts/DashboardLayout'
import SummaryCards from '../components/SummaryCards'
import GroupSection from '../components/GroupSection'
import ExpenseList from '../components/ExpenseList'
import BalanceList from '../components/BalanceList'
import ExpenseForm from '../components/ExpenseForm'

function Dashboard({
  group,
  members,
  expenses,
  calculations,
  onAddMember,
  onRemoveMember,
  onAddExpense,
  onDeleteExpense,
}) {
  const [showExpenseForm, setShowExpenseForm] = useState(false)

  return (
    <DashboardLayout
  onAddExpense={() => setShowExpenseForm(true)}
  userName={members[0]?.name}
  groupName={group?.name}
>
      <div className="mt-8 space-y-8">
        <SummaryCards
          totalSpent={calculations.totalSpent}
          equalShare={calculations.equalShare}
          memberCount={calculations.memberCount}
        />

        <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
          <ExpenseList
            expenses={expenses}
            members={members}
            onDeleteExpense={onDeleteExpense}
          />

          <GroupSection
            members={members}
            onAddMember={onAddMember}
            onRemoveMember={onRemoveMember}
          />
        </div>

        <BalanceList balances={calculations.balances} />

        {showExpenseForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
            <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#101713] p-6 shadow-2xl shadow-emerald-950/30">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-white">
                    Add expense
                  </h3>
                  <p className="mt-1 text-xs text-gray-500">
                    Record a shared group expense
                  </p>
                </div>

                <button
                  onClick={() => setShowExpenseForm(false)}
                  className="rounded-lg px-3 py-2 text-gray-400 hover:bg-white/5"
                >
                  ✕
                </button>
              </div>

              <ExpenseForm
                members={members}
                onAddExpense={onAddExpense}
                onClose={() => setShowExpenseForm(false)}
              />
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}

export default Dashboard

