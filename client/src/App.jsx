
import { useEffect, useMemo, useState } from "react";
import Auth from "./components/Auth";
import Groups from "./components/Groups";
import Dashboard from "./pages/Dashboard";
import { calculateExpenses } from "./utils/calculations";

import {
  getCurrentUser,
  getGroups,
  getExpenses,
  addExpense,
  deleteExpense,
} from "./api/api";

function App() {
  const [user, setUser] = useState(null);
  const [groups, setGroups] = useState([]);
  const [group, setGroup] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const members = useMemo(
    () =>
      (group?.members || []).map((name, index) => ({
        id: `${group._id}-${index}`,
        name,
      })),
    [group]
  );

  const calculations = useMemo(
    () => calculateExpenses(members, expenses),
    [members, expenses]
  );

  useEffect(() => {
    async function initializeApp() {
      const token = localStorage.getItem("token");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await getCurrentUser();
        setUser(response.data.user);
      } catch {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
      } finally {
        setLoading(false);
      }
    }

    initializeApp();
  }, []);

  useEffect(() => {
    if (!user) return;

    async function loadGroups() {
      try {
        setError("");
        const response = await getGroups();

        setGroups(response.data);

        if (response.data.length > 0) {
          setGroup(response.data[0]);
        } else {
          setGroup(null);
        }
      } catch {
        setError("Unable to load your groups.");
      }
    }

    loadGroups();
  }, [user]);

  useEffect(() => {
    if (!group?._id) {
      setExpenses([]);
      return;
    }

    async function loadExpenses() {
      try {
        const response = await getExpenses(group._id);

        setExpenses(
          response.data.map((expense) => ({
            id: expense._id,
            description: expense.description,
            amount: Number(expense.amount),
            paidBy: expense.paidBy,
            date: expense.date,
          }))
        );
      } catch {
        setError("Unable to load group expenses.");
      }
    }

    loadExpenses();
  }, [group?._id]);

  function handleLogin(data) {
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
    setUser(data.user);
  }

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setUser(null);
    setGroup(null);
    setGroups([]);
    setExpenses([]);
  }

  async function handleAddExpense(expense) {
    const response = await addExpense(group._id, {
      description: expense.description,
      amount: Number(expense.amount),
      paidBy: expense.paidBy,
    });

    const saved = response.data;

    setExpenses((current) => [
      {
        id: saved._id,
        description: saved.description,
        amount: Number(saved.amount),
        paidBy: saved.paidBy,
        date: saved.date,
      },
      ...current,
    ]);
  }

  async function handleDeleteExpense(expenseId) {
    await deleteExpense(group._id, expenseId);

    setExpenses((current) =>
      current.filter((expense) => expense.id !== expenseId)
    );
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080D0B] text-emerald-400">
        Loading SplitEasy...
      </main>
    );
  }

  if (!user) {
    return <Auth onLogin={handleLogin} />;
  }

  if (error && !group && groups.length === 0) {
    return (
      <main className="min-h-screen bg-[#080D0B] text-white flex items-center justify-center">
        <p className="text-rose-400">{error}</p>
      </main>
    );
  }

  if (!group) {
    return (
      <div className="min-h-screen bg-[#080D0B] text-white p-6">
        <header className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">
            Split<span className="text-emerald-400">Easy</span>
          </h1>
          <button
            onClick={handleLogout}
            className="text-red-400"
          >
            Logout
          </button>
        </header>

        <Groups
          onSelectGroup={setGroup}
        />
      </div>
    );
  }

  return (
    <>
      <Dashboard
        group={group}
        members={members}
        expenses={expenses}
        calculations={calculations}
        onAddExpense={handleAddExpense}
        onDeleteExpense={handleDeleteExpense}
        onAddMember={() => alert("Member management will be connected next.")}
        onRemoveMember={() => alert("Member management will be connected next.")}
      />

      <button
        onClick={handleLogout}
        className="fixed bottom-5 right-5 z-50 rounded-xl border border-white/10 bg-[#101713] px-4 py-3 text-sm text-red-400 shadow-lg hover:bg-white/5"
      >
        Logout
      </button>
    </>
  );
}

export default App;
