
import { useEffect, useState } from "react";

import {
  HelpCircle,
  Settings,
  Wallet,
  Users,
  Receipt,
  ArrowLeftRight,
  ShieldCheck,
  Mail,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
} from "lucide-react";

import DashboardLayout from "../layouts/DashboardLayout";

import SummaryCards from "../components/SummaryCards";
import GroupSection from "../components/GroupSection";
import ExpenseList from "../components/ExpenseList";
import BalanceList from "../components/BalanceList";
import ExpenseForm from "../components/ExpenseForm";

// Make sure this path matches the location of your api.js file.
import { getSettlements } from "../api/api";

function Dashboard({
  group,
  members,
  expenses,
  calculations,
  activePage,
  onNavigate,
  onAddMember,
  onRemoveMember,
  onAddExpense,
  onDeleteExpense,
}) {
  const [showExpenseForm, setShowExpenseForm] = useState(false);
  const [actionError, setActionError] = useState("");
  const [savingExpense, setSavingExpense] = useState(false);

  // Settlement states
  const [settlementData, setSettlementData] = useState(null);
  const [settlementLoading, setSettlementLoading] = useState(false);
  const [settlementError, setSettlementError] = useState("");
  const [settlementRefresh, setSettlementRefresh] = useState(0);

  const groupId = group?._id || group?.id;

  // Fetch settlement information when Settle Up is opened.
  useEffect(() => {
    if (activePage !== "Settle Up" || !groupId) {
      return;
    }

    let isActive = true;

    const fetchSettlements = async () => {
      setSettlementLoading(true);
      setSettlementError("");

      try {
        const response = await getSettlements(groupId);

        if (isActive) {
          setSettlementData(response.data);
        }
      } catch (error) {
        if (isActive) {
          setSettlementError(
            error.response?.data?.message ||
              error.message ||
              "Unable to load settlement details."
          );
        }
      } finally {
        if (isActive) {
          setSettlementLoading(false);
        }
      }
    };

    fetchSettlements();

    return () => {
      isActive = false;
    };
  }, [activePage, groupId, settlementRefresh]);

  const handleAddExpense = async (expense) => {
    setActionError("");
    setSavingExpense(true);

    try {
      await onAddExpense(expense);
      setShowExpenseForm(false);

      // Refresh settlement information after adding an expense.
      setSettlementRefresh((previous) => previous + 1);
    } catch (error) {
      setActionError(
        error.response?.data?.message ||
          error.message ||
          "Unable to add expense."
      );
    } finally {
      setSavingExpense(false);
    }
  };

  const handleDeleteExpense = async (expenseId) => {
    try {
      await onDeleteExpense(expenseId);

      // Refresh settlement information after deleting an expense.
      setSettlementRefresh((previous) => previous + 1);
    } catch (error) {
      alert(
        error.response?.data?.message ||
          error.message ||
          "Unable to delete expense."
      );
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(Number(amount) || 0);
  };

  const pageHeading = {
    Overview: "Group overview",
    Expenses: "Expense management",
    Groups: "Your groups",
    Balances: "Balance overview",
    "Settle Up": "Settle your expenses",
    "Help Center": "How can we help?",
    Settings: "Account settings",
  };

  // Settlement screen
  const renderSettlements = () => {
    if (!groupId) {
      return (
        <div className="mt-8 rounded-2xl border border-white/10 bg-[#101713] p-8 text-center">
          <Wallet className="mx-auto mb-3 text-emerald-400" size={35} />
          <h3 className="font-semibold text-white">No group selected</h3>
          <p className="mt-2 text-sm text-gray-400">
            Select a group to view its settlements.
          </p>
        </div>
      );
    }

    if (settlementLoading) {
      return (
        <div className="mt-8 rounded-2xl border border-white/10 bg-[#101713] p-10 text-center">
          <RefreshCw
            size={30}
            className="mx-auto animate-spin text-emerald-400"
          />
          <p className="mt-4 text-sm text-gray-400">
            Calculating group settlements...
          </p>
        </div>
      );
    }

    if (settlementError) {
      return (
        <div className="mt-8 rounded-2xl border border-red-500/20 bg-[#101713] p-8 text-center">
          <AlertCircle
            size={32}
            className="mx-auto mb-3 text-red-400"
          />

          <h3 className="font-semibold text-white">
            Could not load settlements
          </h3>

          <p className="mt-2 text-sm text-gray-400">
            {settlementError}
          </p>

          <button
            onClick={() =>
              setSettlementRefresh((previous) => previous + 1)
            }
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-5 py-3 text-sm font-semibold text-black hover:bg-emerald-300"
          >
            <RefreshCw size={16} />
            Try again
          </button>
        </div>
      );
    }

    if (!settlementData) {
      return null;
    }

    const settlements = settlementData.settlements || [];
    const balances = settlementData.balances || [];
    const allSettled = settlements.length === 0;

    return (
      <section className="mt-8 space-y-6">
        {/* Summary */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-[#101713] p-5">
            <p className="text-sm text-gray-400">Total expenses</p>
            <h3 className="mt-3 text-2xl font-bold text-white">
              {formatCurrency(settlementData.totalExpenses)}
            </h3>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#101713] p-5">
            <p className="text-sm text-gray-400">Equal share per person</p>
            <h3 className="mt-3 text-2xl font-bold text-emerald-400">
              {formatCurrency(settlementData.equalShare)}
            </h3>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#101713] p-5">
            <p className="text-sm text-gray-400">Group members</p>
            <h3 className="mt-3 text-2xl font-bold text-white">
              {settlementData.memberCount ?? members.length}
            </h3>
          </div>
        </div>

        {/* Payments */}
        <div className="rounded-2xl border border-white/10 bg-[#101713] p-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-white">
                Required payments
              </h2>
              <p className="mt-1 text-sm text-gray-400">
                Follow these payments to settle all group expenses.
              </p>
            </div>

            <button
              onClick={() =>
                setSettlementRefresh((previous) => previous + 1)
              }
              className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2 text-sm text-gray-300 transition hover:border-emerald-400 hover:text-emerald-400"
            >
              <RefreshCw size={15} />
              Refresh
            </button>
          </div>

          {allSettled ? (
            <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/5 p-8 text-center">
              <CheckCircle2
                size={42}
                className="mx-auto mb-3 text-emerald-400"
              />

              <h3 className="text-lg font-bold text-white">
                All settled!
              </h3>

              <p className="mt-2 text-sm text-gray-400">
                Everyone's expenses are balanced. No payments are required.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {settlements.map((payment, index) => (
                <div
                  key={`${payment.from}-${payment.to}-${index}`}
                  className="flex flex-col gap-3 rounded-xl border border-white/5 bg-white/3 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-400/10 text-sm font-bold text-emerald-400">
                      {payment.from?.charAt(0)?.toUpperCase() || "?"}
                    </div>

                    <div>
                      <p className="font-semibold text-white">
                        {payment.from}
                      </p>
                      <p className="text-xs text-gray-500">Pays</p>
                    </div>

                    <ArrowRight
                      size={18}
                      className="text-emerald-400"
                    />

                    <div>
                      <p className="font-semibold text-white">
                        {payment.to}
                      </p>
                      <p className="text-xs text-gray-500">Receives</p>
                    </div>
                  </div>

                  <p className="text-lg font-bold text-emerald-400">
                    {formatCurrency(payment.amount)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Individual balances */}
        <div className="rounded-2xl border border-white/10 bg-[#101713] p-6">
          <h2 className="mb-5 text-xl font-bold text-white">
            Individual balances
          </h2>

          {balances.length === 0 ? (
            <p className="text-sm text-gray-400">
              No balance information available.
            </p>
          ) : (
            <div className="space-y-3">
              {balances.map((balance, index) => (
                <div
                  key={balance.name || index}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/5 bg-white/3 p-4"
                >
                  <div>
                    <p className="font-semibold text-white">
                      {balance.name}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      Paid: {formatCurrency(balance.totalPaid)}
                    </p>
                  </div>

                  <div className="text-right">
                    <p
                      className={`font-bold ${
                        balance.balance > 0
                          ? "text-emerald-400"
                          : balance.balance < 0
                          ? "text-red-400"
                          : "text-gray-300"
                      }`}
                    >
                      {balance.balance > 0
                        ? `Gets ${formatCurrency(balance.balance)}`
                        : balance.balance < 0
                        ? `Owes ${formatCurrency(
                            Math.abs(balance.balance)
                          )}`
                        : "Settled"}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      Equal share: {formatCurrency(balance.equalShare)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    );
  };

  const renderContent = () => {
    switch (activePage) {
      case "Overview":
        return (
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
                onDeleteExpense={handleDeleteExpense}
              />

              <GroupSection
                members={members}
                onAddMember={onAddMember}
                onRemoveMember={onRemoveMember}
              />
            </div>

            <BalanceList balances={calculations.balances} />
          </div>
        );

      case "Expenses":
        return (
          <section className="mt-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-white">
                  All expenses
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Manage your group's transactions.
                </p>
              </div>

              <button
                onClick={() => setShowExpenseForm(true)}
                className="rounded-xl bg-emerald-400 px-5 py-3 text-sm font-semibold text-black hover:bg-emerald-300"
              >
                + Add expense
              </button>
            </div>

            <ExpenseList
              expenses={expenses}
              members={members}
              onDeleteExpense={handleDeleteExpense}
            />
          </section>
        );

      case "Groups":
        return (
          <section className="mt-8 space-y-6">
            <h2 className="text-xl font-bold text-white">
              Group members
            </h2>

            <GroupSection
              members={members}
              onAddMember={onAddMember}
              onRemoveMember={onRemoveMember}
            />
          </section>
        );

      case "Balances":
        return (
          <section className="mt-8 space-y-6">
            <div>
              <h2 className="text-xl font-bold text-white">
                Your balances
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                See who owes money and who should receive it.
              </p>
            </div>

            <BalanceList balances={calculations.balances} />
          </section>
        );

      case "Settle Up":
        return renderSettlements();

      case "Help Center":
        return (
          <section className="mt-8 space-y-6">
            <div className="rounded-2xl border border-white/10 bg-[#101713] p-6">
              <HelpCircle
                size={30}
                className="mb-4 text-emerald-400"
              />

              <h2 className="text-xl font-bold text-white">
                Welcome to SplitEasy Help Center
              </h2>

              <p className="mt-3 text-sm leading-6 text-gray-400">
                SplitEasy helps you manage shared expenses, organize
                group members and calculate balances.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <InfoCard
                icon={Users}
                title="Manage groups"
                description="Organize people who share expenses."
              />

              <InfoCard
                icon={Receipt}
                title="Track expenses"
                description="Add and manage shared transactions."
              />

              <InfoCard
                icon={Wallet}
                title="Check balances"
                description="Understand who owes money."
              />

              <InfoCard
                icon={ArrowLeftRight}
                title="Settle up"
                description="Calculate payments between members."
              />
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#101713] p-5">
              <div className="flex items-center gap-3">
                <Mail className="text-emerald-400" />

                <div>
                  <h3 className="font-semibold text-white">
                    Need more help?
                  </h3>

                  <p className="mt-1 text-sm text-gray-400">
                    Contact your project support team.
                  </p>
                </div>
              </div>
            </div>
          </section>
        );

      case "Settings":
        return (
          <section className="mt-8 space-y-6">
            <div className="rounded-2xl border border-white/10 bg-[#101713] p-6">
              <Settings
                size={30}
                className="mb-4 text-emerald-400"
              />

              <h2 className="text-xl font-bold text-white">
                Settings
              </h2>

              <p className="mt-2 text-sm text-gray-400">
                Manage your SplitEasy account information.
              </p>

              <div className="mt-6 space-y-4">
                <div className="rounded-xl border border-white/5 bg-white/2 p-4">
                  <p className="text-xs text-gray-500">
                    Current group
                  </p>

                  <p className="mt-1 font-medium text-white">
                    {group?.name || "No group selected"}
                  </p>
                </div>

                <div className="rounded-xl border border-white/5 bg-white/2 p-4">
                  <p className="text-xs text-gray-500">
                    Group members
                  </p>

                  <p className="mt-1 font-medium text-white">
                    {members.length}
                  </p>
                </div>

                <div className="rounded-xl border border-white/5 bg-white/2 p-4">
                  <div className="flex items-center gap-2">
                    <ShieldCheck
                      size={18}
                      className="text-emerald-400"
                    />

                    <p className="font-medium text-white">
                      Account security
                    </p>
                  </div>

                  <p className="mt-2 text-xs text-gray-500">
                    Your account uses token-based authentication.
                  </p>
                </div>
              </div>
            </div>
          </section>
        );

      default:
        return null;
    }
  };

  return (
    <DashboardLayout
      onAddExpense={() => {
        setActionError("");
        setShowExpenseForm(true);
      }}
      userName={members[0]?.name || "User"}
      groupName={group?.name}
      activePage={activePage}
      onNavigate={onNavigate}
    >
      <div className="mt-8">
        <p className="text-sm text-gray-500">
          {group?.name || "SplitEasy"} · {pageHeading[activePage]}
        </p>

        <h1 className="mt-2 text-3xl font-bold text-white">
          {activePage}
          <span className="text-emerald-400">.</span>
        </h1>
      </div>

      {renderContent()}

      {showExpenseForm && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#101713] p-6 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-white">
                  Add expense
                </h3>

                <p className="mt-1 text-xs text-gray-500">
                  Record a shared group expense.
                </p>
              </div>

              <button
                onClick={() => setShowExpenseForm(false)}
                className="rounded-lg px-3 py-2 text-gray-400 hover:bg-white/5"
              >
                ✕
              </button>
            </div>

            {actionError && (
              <p className="mb-4 rounded-lg bg-red-500/10 p-3 text-sm text-red-400">
                {actionError}
              </p>
            )}

            {savingExpense ? (
              <p className="py-4 text-center text-sm text-emerald-400">
                Saving expense...
              </p>
            ) : (
              <ExpenseForm
                members={members}
                onAddExpense={handleAddExpense}
                onClose={() => setShowExpenseForm(false)}
              />
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

function InfoCard({ icon: Icon, title, description }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#101713] p-5">
      <Icon size={23} className="mb-3 text-emerald-400" />

      <h3 className="font-semibold text-white">{title}</h3>

      <p className="mt-2 text-sm leading-6 text-gray-400">
        {description}
      </p>
    </div>
  );
}

export default Dashboard;
