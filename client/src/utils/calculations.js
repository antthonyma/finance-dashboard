export const calculateSummary = (transactions) => {
    const totalIncome = transactions
        .filter(t => t.type === 'income')
        .reduce((acc, t) => acc + Number(t.amount), 0)

    const totalExpenses = transactions
        .filter(t => t.type === 'expense')
        .reduce((acc, t) => acc + Number(t.amount), 0)

    const netBalance = totalIncome - totalExpenses

    const savingsRate = totalIncome > 0
        ? ((netBalance / totalIncome) * 100).toFixed(1)
        : 0

    return { totalIncome, totalExpenses, netBalance, savingsRate }
}

export const calculateCategoryData = (transactions) => {
    const expenses = transactions.filter(t => t.type === 'expense')

    const categoryMap = expenses.reduce((acc, t) => {
        const category = t.category || 'Uncategorized'
        acc[category] = (acc[category] || 0) + Number(t.amount)
        return acc
    }, {})

    return Object.entries(categoryMap).map(([name, value]) => ({
        name,
        value: Number(value.toFixed(2))
    }))
}

export const calculateMonthlyData = (transactions) => {
    const monthlyMap = transactions.reduce((acc, t) => {
        const date = new Date(t.date)
        const month = date.toLocaleDateString('en-CA', {
            year: 'numeric',
            month: 'short',
            timeZone: 'UTC'
        })

        if (!acc[month]) {
            acc[month] = { month, income: 0, expenses: 0 }
        }

        if (t.type === 'income') {
            acc[month].income += Number(t.amount)
        } else {
            acc[month].expenses += Number(t.amount)
        }

        return acc
    }, {})

    return Object.values(monthlyMap).sort(
        (a, b) => new Date(a.month) - new Date(b.month)
    )
}

export const calculateBudgetProgress = (goals, transactions) => {
    const now = new Date()
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`

    const thisMonthGoals = goals.filter(g => g.month.slice(0, 7) === currentMonth.slice(0, 7))

    return thisMonthGoals.map(goal => {
        const spent = transactions
            .filter(t =>
                t.type === 'expense' &&
                t.category === goal.category &&
                t.date.slice(0, 7) === currentMonth.slice(0, 7)
            )
            .reduce((acc, t) => acc + Number(t.amount), 0)

        const limit = Number(goal.monthly_limit)

        const percentage = Math.min((spent / limit) * 100, 100)

        const over = spent > limit

        return {
            ...goal,
            spent,
            limit,
            percentage,
            over
        }
    })
}