
import { useState } from 'react'
import { Users, Plus, X } from 'lucide-react'

function GroupSection({ members, onAddMember, onRemoveMember }) {
  const [name, setName] = useState('')
  const [showInput, setShowInput] = useState(false)

  function handleAdd(e) {
    e.preventDefault()
    if (!name.trim() || members.length >= 6) return

    onAddMember(name.trim())
    setName('')
    setShowInput(false)
  }

  return (
    <section className="rounded-2xl border border-white/[0.07] bg-[#101713] p-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-white">Your group</h3>
          <p className="mt-1 text-xs text-gray-500">
            Shared expense members · {members.length}/6
          </p>
        </div>
        <Users size={19} className="text-emerald-400" />
      </div>

      <div className="mt-4 space-y-3">
        {members.map((member) => (
          <div key={member.id} className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500/15 text-xs font-bold text-emerald-400">
              {member.name.slice(0, 2).toUpperCase()}
            </div>

            <span className="flex-1 text-sm font-medium text-gray-200">
              {member.name}
            </span>

            <button
              onClick={() => onRemoveMember(member.id)}
              disabled={members.length <= 2}
              title="Remove member"
              className="rounded-lg p-1.5 text-gray-500 hover:bg-rose-500/10 hover:text-rose-400 disabled:opacity-30"
            >
              <X size={15} />
            </button>
          </div>
        ))}
      </div>

      {showInput && (
        <form onSubmit={handleAdd} className="mt-3 flex gap-2">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Friend's name"
            maxLength={30}
            autoFocus
            className="min-w-0 flex-1 rounded-lg border border-white/10 bg-[#080D0B] px-3 py-2 text-sm text-white outline-none focus:border-emerald-400"
          />
          <button
            type="submit"
            className="rounded-lg bg-emerald-400 px-3 text-black"
          >
            <Plus size={17} />
          </button>
        </form>
      )}

      <button
        onClick={() => setShowInput(!showInput)}
        disabled={members.length >= 6}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-white/10 py-2 text-sm text-gray-400 transition hover:border-emerald-400/40 hover:text-emerald-400 disabled:opacity-40"
      >
        <Plus size={16} />
        Add member
      </button>
    </section>
  )
}

export default GroupSection
