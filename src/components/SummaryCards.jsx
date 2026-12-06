
import { Wallet, Users, TrendingUp, ArrowUpRight } from 'lucide-react'

function SummaryCards({ totalSpent, equalShare, memberCount }) {
  const stats = [
    {
      title: 'Total expenses',
      value: totalSpent,
      subtitle: 'Total group spending',
      icon: Wallet,
    },
    {
      title: 'Your share',
      value: equalShare,
      subtitle: 'Equal share per person',
      icon: TrendingUp,
    },
    {
      title: 'Active members',
      value: memberCount,
      subtitle: 'People in your group',
      icon: Users,
    },
  ]

  const formatCurrency = (value) =>
    `₹${value.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`

  return (
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {stats.map((stat, index) => {
        const Icon = stat.icon

        return (
          <div
            key={stat.title}
            className={`group relative overflow-hidden rounded-2xl border border-white/[0.07] p-6 transition duration-300 hover:-translate-y-1 hover:border-emerald-400/30 ${
              index === 0
                ? 'bg-linear-to-br from-[#163B29] to-[#101A14]'
                : 'bg-[#101713]'
            }`}
          >
            <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-emerald-400/6 blur-3xl" />

            <div className="relative flex items-center justify-between">
              <span className="text-sm text-gray-400">{stat.title}</span>
              <div className="rounded-xl bg-emerald-400/10 p-3 text-emerald-400">
                <Icon size={20} />
              </div>
            </div>

            <div className="relative mt-6 flex items-end justify-between">
              <div>
                <h3 className="text-2xl font-bold text-white">
                  {index === 2 ? stat.value : formatCurrency(stat.value)}
                </h3>
                <p className="mt-2 text-xs text-gray-500">{stat.subtitle}</p>
              </div>
              <ArrowUpRight size={18} className="text-emerald-400" />
            </div>
          </div>
        )
      })}
    </section>
  )
}

export default SummaryCards
