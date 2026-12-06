
import { ArrowDownLeft, ArrowUpRight } from 'lucide-react'

function BalanceList({ balances }) {
  const formatCurrency = (amount) =>
    `₹${Math.abs(amount).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`

  return (
    <section className="rounded-2xl border border-white/[0.07] bg-[#101713] p-6">
      <h3 className="font-semibold text-white">Group balances</h3>
      <p className="mt-1 text-xs text-gray-500">
        Paid amount minus equal share
      </p>

      <div className="mt-6 space-y-5">
        {balances.map((person) => {
          const positive = person.balance > 0
          const negative = person.balance < 0

          return (
            <div
              key={person.id}
              className="flex items-center justify-between gap-3"
            >
              <div>
                <p className="text-sm text-gray-200">{person.name}</p>
                <p className="mt-1 text-xs text-gray-500">
                  Paid {formatCurrency(person.totalPaid)}
                </p>
              </div>

              <div
                className={`flex items-center gap-2 text-sm font-semibold ${
                  positive
                    ? 'text-emerald-400'
                    : negative
                      ? 'text-rose-400'
                      : 'text-gray-400'
                }`}
              >
                {positive && <ArrowDownLeft size={16} />}
                {negative && <ArrowUpRight size={16} />}
                {person.balance === 0
                  ? 'Settled'
                  : `${positive ? '+' : '-'}${formatCurrency(person.balance)}`}
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}

export default BalanceList
