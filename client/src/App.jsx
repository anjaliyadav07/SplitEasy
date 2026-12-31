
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

  const [activePage, setActivePage] = useState("Overview");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Convert group members into objects
  const members = useMemo(
    () =>
      (group?.members || []).map((name, index) => ({
        id: `${group._id}-${index}`,
        name,
      })),
    [group]
  );

  // Calculate expenses and balances
  const calculations = useMemo(
    () => calculateExpenses(members, expenses),
    [members, expenses]
  );

  // Initialize authentication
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
      } catch (error) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    initializeApp();
  }, []);

  // Load groups
  useEffect(() => {
    if (!user) return;

    async function loadGroups() {
      try {
        setError("");

        const response = await getGroups();
        const fetchedGroups = response.data || [];

        setGroups(fetchedGroups);

        if (fetchedGroups.length > 0) {
          setGroup((current) => {
            return (
              fetchedGroups.find((g) => g._id === current?._id) ||
              fetchedGroups[0]
            );
          });
        } else {
          setGroup(null);
        }
      } catch (error) {
        setError("Unable to load your groups.");
      }
    }

    loadGroups();
  }, [user]);

  // Load expenses whenever group changes
  useEffect(() => {
    if (!group?._id) {
      setExpenses([]);
      return;
    }

    async function loadExpenses() {
      try {
        setError("");

        const response = await getExpenses(group._id);

        setExpenses(
          (response.data || []).map((expense) => ({
            id: expense._id,
            description: expense.description,
            amount: Number(expense.amount),
            paidBy: expense.paidBy,
            date: expense.date,
          }))
        );
      } catch (error) {
        setError("Unable to load group expenses.");
      }
    }

    loadExpenses();
  }, [group?._id]);

  // Login
  function handleLogin(data) {
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));

    setUser(data.user);
    setActivePage("Overview");
    setError("");
  }

  // Logout
  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setUser(null);
    setGroup(null);
    setGroups([]);
    setExpenses([]);
    setActivePage("Overview");
    setError("");
  }

  // Add expense
  async function handleAddExpense(expense) {
    if (!group?._id) {
      throw new Error("Please select a group first.");
    }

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

  // Delete expense
  async function handleDeleteExpense(expenseId) {
    await deleteExpense(group._id, expenseId);

    setExpenses((current) =>
      current.filter((expense) => expense.id !== expenseId)
    );
  }

  // Loading screen
  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080D0B] text-emerald-400">
        Loading SplitEasy...
      </main>
    );
  }

  // Authentication screen
  if (!user) {
    return <Auth onLogin={handleLogin} />;
  }

  // Group loading error
  if (error && !group && groups.length === 0) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080D0B] p-6 text-center text-white">
        <div>
          <p className="text-rose-400">{error}</p>
          <button
            onClick={handleLogout}
            className="mt-4 rounded-lg bg-emerald-400 px-4 py-2 text-black"
          >
            Back to login
          </button>
        </div>
      </main>
    );
  }

  // No groups available
  if (!group) {
    return (
      <div className="min-h-screen bg-[#080D0B] p-6 text-white">
        <header className="mb-8 flex items-center justify-between">
          <h1 className="text-2xl font-bold">
            Split<span className="text-emerald-400">Easy</span>
          </h1>

          <button
            onClick={handleLogout}
            className="text-red-400 hover:text-red-300"
          >
            Logout
          </button>
        </header>

        <Groups onSelectGroup={setGroup} />
      </div>
    );
  }

  return (
    <Dashboard
      group={group}
      members={members}
      expenses={expenses}
      calculations={calculations}
      activePage={activePage}
      onNavigate={setActivePage}
      onAddExpense={handleAddExpense}
      onDeleteExpense={handleDeleteExpense}
      onAddMember={() =>
        alert("Member management will be connected next.")
      }
      onRemoveMember={() =>
        alert("Member management will be connected next.")
      }
    />
  );
}

export default App;
