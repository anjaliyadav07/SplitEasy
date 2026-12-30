
import { useState } from 'react'
import {
  LayoutDashboard,
  Receipt,
  Users,
  Wallet,
  Settings,
  CircleHelp,
  Sparkles,
  Menu,
  X,
} from 'lucide-react'

const menuItems = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'Expenses', icon: Receipt },
  { label: 'Groups', icon: Users },
  { label: 'Balances', icon: Wallet },
]

function Sidebar() {
  const [isOpen, setIsOpen] = useState(false)

  const navigation = (
    <>
      <p className="mb-4 text-[10px] font-semibold uppercase tracking-[2px] text-gray-500">
        Workspace
      </p>

      <nav className="space-y-2">
        {menuItems.map((item, index) => {
          const Icon = item.icon

          return (
            <button
              key={item.label}
              onClick={() => setIsOpen(false)}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
                index === 0
                  ? 'bg-emerald-400/10 text-emerald-400'
                  : 'text-gray-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Icon size={18} />
              {item.label}
            </button>
          )
        })}
      </nav>

      <div className="mt-auto space-y-3">
        <button className="flex w-full items-center gap-3 px-4 py-3 text-sm text-gray-400 hover:text-white">
          <CircleHelp size={18} /> Help center
        </button>

        <button className="flex w-full items-center gap-3 px-4 py-3 text-sm text-gray-400 hover:text-white">
          <Settings size={18} /> Settings
        </button>

        <div className="rounded-2xl border border-emerald-500/10 bg-emerald-500/5 p-4">
          <Sparkles size={19} className="mb-3 text-emerald-400" />
          <p className="text-sm font-semibold text-white">Better together.</p>
          <p className="mt-1 text-xs leading-5 text-gray-400">
            Keep every shared expense organized.
          </p>
        </div>
      </div>
    </>
  )

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="fixed left-0 top-0 z-30 hidden h-screen w-64 flex-col border-r border-white/6 bg-[#0B110E] p-6 lg:flex">
        <Brand />
        {navigation}
      </aside>

      {/* Mobile Header */}
      <header className="fixed left-0 right-0 top-0 z-40 flex items-center justify-between border-b border-white/10 bg-[#0B110E] px-5 py-3 lg:hidden">
        <Brand />
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="rounded-lg border border-white/10 p-2 text-white"
          aria-label="Toggle navigation"
        >
          {isOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
      </header>

      {/* Mobile Drawer */}
      {isOpen && (
        <>
          <button
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 z-40 bg-black/60 lg:hidden"
            aria-label="Close navigation"
          />

          <aside className="fixed bottom-0 left-0 top-16.25 z-50 flex w-72 flex-col border-r border-white/10 bg-[#0B110E] p-6 lg:hidden">
            {navigation}
          </aside>
        </>
      )}
    </>
  )
}

function Brand() {
  return (
    <div className="mb-10 flex items-center gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400 text-black">
        <Wallet size={21} />
      </div>
      <div>
        <h1 className="text-xl font-bold text-white">SplitEasy</h1>
        <p className="text-[10px] uppercase tracking-[2px] text-emerald-400">
          Smart finance
        </p>
      </div>
    </div>
  )
}

export default Sidebar
