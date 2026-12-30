
import { Utensils, Car, ShoppingBag, Receipt, Trash2 } from 'lucide-react'

function ExpenseList({ expenses, members, onDeleteExpense }) {
  const getIcon = (description) => {
    const text = description.toLowerCase()

    if (text.includes('food') || text.includes('dinner')) return Utensils
    if (text.includes('cab') || text.includes('travel')) return Car
    if (text.includes('shop') || text.includes('grocery')) return ShoppingBag

    return Receipt
  }

  const formatCurrency = (amount) =>
    `₹${Number(amount).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`

  return (
    <section className="rounded-2xl border border-white/[0.07] bg-[#101713] p-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-white">Recent expenses</h3>
          <p className="mt-1 text-xs text-gray-500">
            Your group's transactions
          </p>
        </div>
        <span className="text-xs text-emerald-400">
          {expenses.length} expenses
        </span>
      </div>

      <div className="mt-6 space-y-5">
        {expenses.length === 0 ? (
          <div className="py-10 text-center">
            <Receipt className="mx-auto mb-3 text-gray-500" size={30} />
            <p className="text-sm text-gray-300">No expenses yet</p>
            <p className="mt-1 text-xs text-gray-500">
              Add your first shared expense.
            </p>
          </div>
        ) : (
          expenses.map((expense) => {
            const Icon = getIcon(expense.description)

            const payer = members.find(
              (member) => member.name === expense.paidBy
            )

            return (
              <div key={expense.id} className="flex items-center gap-3">
                <div className="rounded-xl bg-white/4 p-3 text-emerald-400">
                  <Icon size={19} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-white">
                    {expense.description}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    Paid by {payer?.name || expense.paidBy || 'Unknown'}
                  </p>
                </div>

                <span className="whitespace-nowrap text-sm font-semibold text-white">
                  {formatCurrency(expense.amount)}
                </span>

                <button
                  onClick={() => onDeleteExpense(expense.id)}
                  title="Delete expense"
                  className="rounded-lg p-2 text-gray-500 hover:bg-rose-500/10 hover:text-rose-400"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            )
          })
        )}
      </div>
    </section>
  )
}

export default ExpenseList
