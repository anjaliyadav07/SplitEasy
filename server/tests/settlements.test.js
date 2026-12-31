
const test = require("node:test");
const assert = require("node:assert/strict");

const {
  calculateSettlements,
} = require("../utils/settlements");

// Helper to verify that all payments settle everyone's balance.
function verifySettlements(members, expenses, settlements) {
  const totalSpent = expenses.reduce(
    (sum, expense) =>
      sum + Math.round(Number(expense.amount) * 100),
    0
  );

  const baseShare = Math.floor(totalSpent / members.length);
  const remainder = totalSpent % members.length;

  const balances = new Map();

  members.forEach((member, index) => {
    const name = typeof member === "string" ? member : member.name;

    balances.set(
      name,
      -baseShare - (index < remainder ? 1 : 0)
    );
  });

  expenses.forEach((expense) => {
    const paid = Math.round(Number(expense.amount) * 100);

    balances.set(
      expense.paidBy,
      balances.get(expense.paidBy) + paid
    );
  });

  settlements.forEach((payment) => {
    const amount = Math.round(payment.amount * 100);

    balances.set(
      payment.from,
      balances.get(payment.from) + amount
    );

    balances.set(
      payment.to,
      balances.get(payment.to) - amount
    );
  });

  for (const balance of balances.values()) {
    assert.equal(balance, 0);
  }
}

// Case 1: Three people
test("three people: correct settlement payments", () => {
  const members = ["Aman", "Riya", "Karan"];

  const expenses = [
    { amount: 900, paidBy: "Aman" },
    { amount: 300, paidBy: "Riya" },
  ];

  const result = calculateSettlements(members, expenses);

  assert.deepEqual(result, [
    { from: "Karan", to: "Aman", amount: 400 },
    { from: "Riya", to: "Aman", amount: 100 },
  ]);

  verifySettlements(members, expenses, result);
});

// Case 2: Four people
test("four people: generates three payments", () => {
  const members = ["A", "B", "C", "D"];

  const expenses = [
    { amount: 1000, paidBy: "A" },
    { amount: 600, paidBy: "B" },
  ];

  const result = calculateSettlements(members, expenses);

  assert.equal(result.length, 3);

  verifySettlements(members, expenses, result);
});

// Case 3: Everyone paid equally
test("already even: no settlements required", () => {
  const members = ["A", "B", "C"];

  const expenses = [
    { amount: 300, paidBy: "A" },
    { amount: 300, paidBy: "B" },
    { amount: 300, paidBy: "C" },
  ];

  const result = calculateSettlements(members, expenses);

  assert.deepEqual(result, []);
});

// Case 4: No expenses
test("no expenses: returns empty settlements without crashing", () => {
  const members = ["A", "B", "C"];

  const result = calculateSettlements(members, []);

  assert.deepEqual(result, []);
});

// Extra: Decimal amounts
test("decimal amounts: settlements remain accurate to two decimals", () => {
  const members = ["A", "B"];

  const expenses = [
    { amount: 100.50, paidBy: "A" },
  ];

  const result = calculateSettlements(members, expenses);

  assert.deepEqual(result, [
    { from: "B", to: "A", amount: 50.25 },
  ]);

  verifySettlements(members, expenses, result);
});

// Extra: Empty member list
test("empty member list: returns no settlements", () => {
  assert.deepEqual(calculateSettlements([], []), []);
});
