
function roundToCents(amount) {
  return Math.round((amount + Number.EPSILON) * 100);
}

function calculateSettlements(members, expenses) {
  if (!Array.isArray(members) || !Array.isArray(expenses)) {
    throw new TypeError("Members and expenses must be arrays.");
  }

  if (members.length === 0 || expenses.length === 0) {
    return [];
  }

  const memberNames = members.map((member) =>
    typeof member === "string" ? member : member.name
  );

  if (
    memberNames.some((name) => !name) ||
    new Set(memberNames).size !== memberNames.length
  ) {
    throw new Error("Members must have unique valid names.");
  }

  const totalPaid = new Map(
    memberNames.map((name) => [name, 0])
  );

  let totalSpent = 0;

  for (const expense of expenses) {
    const amount = Number(expense.amount);
    const paidBy = expense.paidBy;

    if (!Number.isFinite(amount) || amount < 0) {
      throw new Error("Expense amounts must be valid non-negative numbers.");
    }

    if (!totalPaid.has(paidBy)) {
      throw new Error(`Unknown expense payer: ${paidBy}`);
    }

    const cents = roundToCents(amount);

    totalSpent += cents;
    totalPaid.set(
      paidBy,
      totalPaid.get(paidBy) + cents
    );
  }

  // Divide the total equally, distributing leftover cents
  // so that the sum of all balances is exactly zero.
  const baseShare = Math.floor(totalSpent / memberNames.length);
  const remainder = totalSpent % memberNames.length;

  const balances = memberNames.map((name, index) => {
    const share = baseShare + (index < remainder ? 1 : 0);

    return {
      name,
      balance: totalPaid.get(name) - share,
    };
  });

  const settlements = [];

  const debtors = balances
    .filter((person) => person.balance < 0)
    .map((person) => ({ ...person }))
    .sort((a, b) => a.balance - b.balance);

  const creditors = balances
    .filter((person) => person.balance > 0)
    .map((person) => ({ ...person }))
    .sort((a, b) => b.balance - a.balance);

  let debtorIndex = 0;
  let creditorIndex = 0;

  while (
    debtorIndex < debtors.length &&
    creditorIndex < creditors.length
  ) {
    const debtor = debtors[debtorIndex];
    const creditor = creditors[creditorIndex];

    const amount = Math.min(
      -debtor.balance,
      creditor.balance
    );

    if (amount >= 1) {
      settlements.push({
        from: debtor.name,
        to: creditor.name,
        amount: Number((amount / 100).toFixed(2)),
      });
    }

    debtor.balance += amount;
    creditor.balance -= amount;

    if (debtor.balance === 0) {
      debtorIndex++;
    }

    if (creditor.balance === 0) {
      creditorIndex++;
    }
  }

  return settlements;
}

module.exports = { calculateSettlements };
