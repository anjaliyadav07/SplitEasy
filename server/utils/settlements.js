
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

  // Get member names
  const names = members.map((member) =>
    typeof member === "string" ? member : member.name
  );

  if (
    names.some((name) => !name) ||
    new Set(names).size !== names.length
  ) {
    throw new Error("Members must have unique valid names.");
  }

  // Calculate how much each member paid
  const paidAmounts = new Map(
    names.map((name) => [name, 0])
  );

  let totalSpent = 0;

  for (const expense of expenses) {
    const amount = Number(expense.amount);

    if (!Number.isFinite(amount) || amount < 0) {
      throw new Error("Invalid expense amount.");
    }

    if (!paidAmounts.has(expense.paidBy)) {
      throw new Error(`Unknown payer: ${expense.paidBy}`);
    }

    const cents = roundToCents(amount);

    totalSpent += cents;

    paidAmounts.set(
      expense.paidBy,
      paidAmounts.get(expense.paidBy) + cents
    );
  }

  // Calculate equal share in paise
  const baseShare = Math.floor(totalSpent / names.length);
  const remainder = totalSpent % names.length;

  // Calculate individual balances
  const balances = names.map((name, index) => {
    const share =
      baseShare + (index < remainder ? 1 : 0);

    return {
      name,
      balance: paidAmounts.get(name) - share,
    };
  });

  // Separate debtors and creditors
  const debtors = balances
    .filter((person) => person.balance < 0)
    .map((person) => ({ ...person }))
    .sort((a, b) => a.balance - b.balance);

  const creditors = balances
    .filter((person) => person.balance > 0)
    .map((person) => ({ ...person }))
    .sort((a, b) => b.balance - a.balance);

  const settlements = [];

  let debtorIndex = 0;
  let creditorIndex = 0;

  // Match debtors with creditors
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

    // Ignore payments smaller than 1 paise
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
