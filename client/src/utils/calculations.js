
export function calculateExpenses(members, expenses) {
  const totalSpent = expenses.reduce(
    (total, expense) => total + Number(expense.amount),
    0
  )

  const memberCount = members.length

  const equalShare = memberCount > 0
    ? totalSpent / memberCount
    : 0

  const balances = members.map((member) => {
    const totalPaid = expenses
      .filter((expense) => expense.paidBy === member.name)
      .reduce(
        (total, expense) => total + Number(expense.amount),
        0
      )

    const balance = totalPaid - equalShare

    return {
      ...member,
      totalPaid,
      equalShare,
      balance,
      isOwed: balance > 0,
      owes: balance < 0,
    }
  })

  return {
    totalSpent,
    equalShare,
    balances,
    memberCount,
  }
}
