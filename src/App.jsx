
import { useEffect, useMemo, useState } from 'react'
import { Users, Plus, ArrowRight, Wallet } from 'lucide-react'
import Dashboard from './pages/Dashboard'
import { calculateExpenses } from './utils/calculations'

const STORAGE_KEY = 'spliteasy-data'

function readSavedData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return null

    const parsed = JSON.parse(saved)

    if (!Array.isArray(parsed.members) || !Array.isArray(parsed.expenses)) {
      return null
    }

    return parsed
  } catch {
    return null
  }
}

function GroupSetup({ onCreateGroup }) {
  const [groupName, setGroupName] = useState('My Friends')
  const [ownerName, setOwnerName] = useState('')
  const [friendNames, setFriendNames] = useState([''])

  function updateFriend(index, value) {
    setFriendNames(current =>
      current.map((name, i) => i === index ? value : name)
    )
  }

  function addFriendField() {
    if (friendNames.length < 5) {
      setFriendNames(current => [...current, ''])
    }
  }

  function removeFriendField(index) {
    setFriendNames(current => current.filter((_, i) => i !== index))
  }

  function handleSubmit(e) {
    e.preventDefault()

    const names = [
      ownerName.trim(),
      ...friendNames.map(name => name.trim()),
    ].filter(Boolean)

    if (names.length < 2 || names.length > 6) return

    const uniqueNames = new Set(names.map(name => name.toLowerCase()))

    if (uniqueNames.size !== names.length) {
      alert('Please enter different names for each member.')
      return
    }

    onCreateGroup({
      groupName: groupName.trim() || 'My Friends',
      members: names.map(name => ({
        id: crypto.randomUUID(),
        name,
      })),
    })
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#080D0B] px-4 py-4 text-white">
      <div className="w-full max-w-xl">

        {/* Brand */}
        <div className="mb-4 flex items-center justify-center gap-3">
          <div className="rounded-xl bg-emerald-400 p-2.5 text-black">
            <Wallet size={23} />
          </div>
          <div>
            <h1 className="text-xl font-bold">SplitEasy</h1>
            <p className="text-[10px] uppercase tracking-[2px] text-emerald-400">
              Smart Finance
            </p>
          </div>
        </div>

        {/* Form Card */}
        <div className="rounded-2xl border border-white/8 bg-[#101713] p-5 shadow-2xl shadow-emerald-950/20">

          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-400">
              <Users size={21} />
            </div>
            <div>
              <h2 className="text-xl font-bold">Create your group</h2>
              <p className="mt-1 text-xs text-gray-400">
                Start tracking shared expenses together.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">

            {/* Group and Owner */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs text-gray-300">
                  Group name
                </label>
                <input
                  value={groupName}
                  onChange={e => setGroupName(e.target.value)}
                  placeholder="e.g. Goa Trip"
                  maxLength={40}
                  className="w-full rounded-lg border border-white/10 bg-[#080D0B] px-3 py-2.5 text-sm text-white outline-none transition focus:border-emerald-400"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs text-gray-300">
                  Your name
                </label>
                <input
                  value={ownerName}
                  onChange={e => setOwnerName(e.target.value)}
                  placeholder="Enter your name"
                  maxLength={30}
                  required
                  className="w-full rounded-lg border border-white/10 bg-[#080D0B] px-3 py-2.5 text-sm text-white outline-none transition focus:border-emerald-400"
                />
              </div>
            </div>

            {/* Friends */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <label className="text-xs text-gray-300">
                  Add your friends
                </label>
                <span className="text-xs text-gray-500">
                  {friendNames.length + 1}/6 members
                </span>
              </div>

              <div className="space-y-2">
                {friendNames.map((name, index) => (
                  <div key={index} className="flex gap-2">
                    <input
                      value={name}
                      onChange={e => updateFriend(index, e.target.value)}
                      placeholder={`Friend ${index + 1} name`}
                      maxLength={30}
                      required
                      className="min-w-0 flex-1 rounded-lg border border-white/10 bg-[#080D0B] px-3 py-2.5 text-sm text-white outline-none transition focus:border-emerald-400"
                    />

                    {friendNames.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeFriendField(index)}
                        className="rounded-lg border border-white/10 px-2 text-gray-400 hover:text-rose-400"
                      >
                        ×
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {friendNames.length < 5 && (
                <button
                  type="button"
                  onClick={addFriendField}
                  className="mt-2 flex items-center gap-1.5 text-xs text-emerald-400 hover:text-emerald-300"
                >
                  <Plus size={15} />
                  Add another friend
                </button>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-400 py-3 text-sm font-semibold text-black transition hover:bg-emerald-300"
            >
              Create group
              <ArrowRight size={17} />
            </button>

            <p className="text-center text-[11px] text-gray-500">
              Your group can have 2–6 members.
            </p>
          </form>
        </div>
      </div>
    </main>
  )
}

function App() {
  const [savedData] = useState(readSavedData)

  const [group, setGroup] = useState(() => savedData?.group ?? null)
  const [members, setMembers] = useState(() => savedData?.members ?? [])
  const [expenses, setExpenses] = useState(() => savedData?.expenses ?? [])

  useEffect(() => {
    if (!group) {
      localStorage.removeItem(STORAGE_KEY)
      return
    }

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ group, members, expenses })
    )
  }, [group, members, expenses])

  const calculations = useMemo(
    () => calculateExpenses(members, expenses),
    [members, expenses]
  )

  function handleCreateGroup(newGroup) {
    setGroup({ name: newGroup.groupName })
    setMembers(newGroup.members)
    setExpenses([])
  }

  function handleAddMember(name) {
    if (members.length >= 6) return

    const exists = members.some(
      member => member.name.toLowerCase() === name.toLowerCase()
    )

    if (exists) {
      alert('This member is already in your group.')
      return
    }

    setMembers(current => [
      ...current,
      { id: crypto.randomUUID(), name },
    ])
  }

  function handleRemoveMember(memberId) {
    if (members.length <= 2) {
      alert('A group must have at least two members.')
      return
    }

    const hasExpenses = expenses.some(
      expense => expense.paidBy === memberId
    )

    if (hasExpenses) {
      alert('Delete this member’s expenses before removing them.')
      return
    }

    setMembers(current =>
      current.filter(member => member.id !== memberId)
    )
  }

  function handleAddExpense(expense) {
    setExpenses(current => [expense, ...current])
  }

  function handleDeleteExpense(expenseId) {
    setExpenses(current =>
      current.filter(expense => expense.id !== expenseId)
    )
  }

  if (!group || members.length < 2) {
    return <GroupSetup onCreateGroup={handleCreateGroup} />
  }

  return (
    <Dashboard
      group={group}
      members={members}
      expenses={expenses}
      calculations={calculations}
      onAddMember={handleAddMember}
      onRemoveMember={handleRemoveMember}
      onAddExpense={handleAddExpense}
      onDeleteExpense={handleDeleteExpense}
    />
  )
}

export default App
