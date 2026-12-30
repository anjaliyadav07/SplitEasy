
import { useEffect, useMemo, useState } from 'react'
import { Users, Plus, ArrowRight, Wallet } from 'lucide-react'
import Dashboard from './pages/Dashboard'
import { calculateExpenses } from './utils/calculations'
import {
  getPeople,
  addPerson,
  deletePerson,
  getExpenses,
  addExpense,
  deleteExpense,
} from './api/api'

const STORAGE_KEY = 'spliteasy-data'

function readSavedGroup() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? JSON.parse(saved).group ?? null : null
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
      members: names.map(name => ({ name })),
    })
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#080D0B] px-4 py-4 text-white">
      <div className="w-full max-w-xl">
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
  const [group, setGroup] = useState(readSavedGroup)
  const [members, setMembers] = useState([])
  const [expenses, setExpenses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true)
        setError('')

        const [peopleData, expenseData] = await Promise.all([
          getPeople(),
          getExpenses(),
        ])

        setMembers(peopleData.map(person => ({
          id: person._id,
          name: person.name,
        })))

        setExpenses(expenseData.map(expense => ({
          id: expense._id,
          description: expense.description,
          amount: Number(expense.amount),
          paidBy: expense.paidBy,
          date: expense.date,
        })))
      } catch (err) {
        setError(err.message || 'Could not connect to the server.')
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  useEffect(() => {
    if (group) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ group }))
    } else {
      localStorage.removeItem(STORAGE_KEY)
    }
  }, [group])

  const calculations = useMemo(
    () => calculateExpenses(members, expenses),
    [members, expenses]
  )

  async function handleCreateGroup(newGroup) {
    try {
      setError('')

      const existingPeople = await getPeople()

      const createdMembers = await Promise.all(
        newGroup.members.map(async member => {
          const existing = existingPeople.find(
            person => person.name.toLowerCase() === member.name.toLowerCase()
          )

          const person = existing || await addPerson(member.name)

          return {
            id: person._id,
            name: person.name,
          }
        })
      )

      setGroup({ name: newGroup.groupName })
      setMembers(createdMembers)
    } catch (err) {
      setError(err.message || 'Could not create group.')
    }
  }

  async function handleAddMember(name) {
    if (members.length >= 6) return

    if (members.some(member =>
      member.name.toLowerCase() === name.trim().toLowerCase()
    )) {
      alert('This member is already in your group.')
      return
    }

    try {
      const person = await addPerson(name.trim())

      setMembers(current => [
        ...current,
        { id: person._id, name: person.name },
      ])
    } catch (err) {
      alert(err.message)
    }
  }

  async function handleRemoveMember(memberId) {
    if (members.length <= 2) {
      alert('A group must have at least two members.')
      return
    }

    const member = members.find(item => item.id === memberId)
    if (!member) return

    const hasExpenses = expenses.some(
      expense => expense.paidBy === member.name
    )

    if (hasExpenses) {
      alert('Delete this member’s expenses before removing them.')
      return
    }

    try {
      await deletePerson(memberId)
      setMembers(current =>
        current.filter(item => item.id !== memberId)
      )
    } catch (err) {
      alert(err.message)
    }
  }

  async function handleAddExpense(expense) {
    const savedExpense = await addExpense(expense)

    setExpenses(current => [
      {
        id: savedExpense._id,
        description: savedExpense.description,
        amount: Number(savedExpense.amount),
        paidBy: savedExpense.paidBy,
        date: savedExpense.date,
      },
      ...current,
    ])
  }

  async function handleDeleteExpense(expenseId) {
    try {
      await deleteExpense(expenseId)

      setExpenses(current =>
        current.filter(expense => expense.id !== expenseId)
      )
    } catch (err) {
      alert(err.message)
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080D0B] text-emerald-400">
        Loading your expenses...
      </main>
    )
  }

  if (error && members.length === 0) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#080D0B] px-4 text-center text-white">
        <p className="text-rose-400">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="rounded-lg bg-emerald-400 px-5 py-2 font-semibold text-black"
        >
          Retry
        </button>
      </main>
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
