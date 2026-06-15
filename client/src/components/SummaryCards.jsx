const SummaryCards = ({ totalIncome, totalExpenses, netBalance, savingsRate }) => {
    const cards = [
        {
            title: 'Total Income',
            value: `$${Number(totalIncome).toLocaleString('en-CA', { minimumFractionDigits: 2 })}`,
            color: 'bg-green-100 text-green-800'
        },
        {
            title: 'Total Expenses',
            value: `$${Number(totalExpenses).toLocaleString('en-CA', { minimumFractionDigits: 2 })}`,
            color: 'bg-red-100 text-red-800'
        },
        {
            title: 'Net Balance',
            value: `$${Number(netBalance).toLocaleString('en-CA', { minimumFractionDigits: 2 })}`,
            color: netBalance >= 0 ? 'bg-blue-100 text-blue-800' : 'bg-orange-100 text-orange-800'
        },
        {
            title: 'Savings Rate',
            value: `${savingsRate}%`,
            color: 'bg-purple-100 text-purple-800'
        }
    ]

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {cards.map((card) => (
                <div
                    key={card.title}
                    className={`p-4 rounded-lg shadow ${card.color}`}
                >
                    <p className="text-sm font-medium opacity-75">{card.title}</p>
                    <p className="text-2xl font-bold mt-1">{card.value}</p>
                </div>
            ))}
        </div>
    )
}

export default SummaryCards