import { useState, useEffect } from 'react'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'
import SummaryCards from '../components/SummaryCards'
import Charts from '../components/Charts'
import BudgetGoals from '../components/BudgetGoals'
import CSVImport from '../components/CSVImport'
import AIReport from '../components/AIReport'
import LoadingSkeleton from '../components/LoadingSkeleton'
import {
    calculateSummary,
    calculateCategoryData,
    calculateMonthlyData,
    calculateBudgetProgress
} from '../utils/calculations'
import toast from 'react-hot-toast'

const Dashboard = () => {
    const { user, logout } = useAuth()
    const [transactions, setTransactions] = useState([])
    const [budgetGoals, setBudgetGoals] = useState([])
    const [loading, setLoading] = useState(true)
    const [formData, setFormData] = useState({
        type: 'expense',
        amount: '',
        description: '',
        category: '',
        date: '',
        notes: ''
    })

    const fetchTransactions = async () => {
        try {
            const response = await api.get('/transactions')
            setTransactions(response.data)
        } catch (err) {
            toast.error('Failed to load transactions.')
        } finally {
            setLoading(false)
        }
    }

    const fetchBudgetGoals = async () => {
        try {
            const response = await api.get('/budget')
            setBudgetGoals(response.data)
        } catch (err) {
            toast.error('Failed to load budget goals.')
        }
    }

    useEffect(() => {
        const loadData = async () => {
            await Promise.all([fetchTransactions(), fetchBudgetGoals()])
            setLoading(false)
        }
        loadData()
    }, [])

    const summary = calculateSummary(transactions)
    const categoryData = calculateCategoryData(transactions)
    const monthlyData = calculateMonthlyData(transactions)
    const budgetProgress = calculateBudgetProgress(budgetGoals, transactions)

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        try {
            await api.post('/transactions', formData)

            setFormData({
                type: 'expense',
                amount: '',
                description: '',
                category: '',
                date: '',
                notes: ''
            })

            fetchTransactions()
            toast.success('Transaction added!')
        } catch (err) {
            toast.error('Failed to add transaction.')
        }
    }

    const handleDelete = async (id) => {
        try {
            await api.delete(`/transactions/${id}`)
            fetchTransactions()
        } catch (err) {
            toast.error('Failed to delete transaction.')
        }
    }

    const [concerns, setConcerns] = useState('')
    const [concernsSaved, setConcernsSaved] = useState(false)

    const handleSaveConcerns = async () => {
        try {
            await api.put('/auth/concerns', { financial_concerns: concerns })
            toast.success('Concerns saved!')
            setConcernsSaved(true)
            setTimeout(() => setConcernsSaved(false), 3000)
        } catch (err) {
            toast.error('Failed to save concerns.')
        }
    }

    return (
        <div className="min-h-screen bg-gray-100 p-8">
            <div className="max-w-5xl mx-auto">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold">Welcome, {user?.full_name}</h1>
                    <div className="flex gap-3">
                        <CSVImport onImportComplete={fetchTransactions} />
                        <button
                            onClick={logout}
                            className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700"
                        >
                            Log Out
                        </button>
                    </div>
                </div>

                <SummaryCards {...summary} />

                {loading ? (
                    <LoadingSkeleton />
                ) : (
                    <Charts categoryData={categoryData} monthlyData={monthlyData} />
                )}

                <BudgetGoals
                    goals={budgetProgress}
                    transactions={transactions}
                    onGoalsChange={fetchBudgetGoals}
                />

                <AIReport />

                <div className="bg-white p-6 rounded-lg shadow mb-6">
                    <h2 className="text-xl font-semibold mb-4">Add Transaction</h2>
                    <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium mb-1">Type</label>
                            <select
                                name="type"
                                value={formData.type}
                                onChange={handleChange}
                                className="w-full border rounded px-3 py-2"
                            >
                                <option value="expense">Expense</option>
                                <option value="income">Income</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-1">Amount</label>
                            <input
                                type="number"
                                name="amount"
                                step="0.01"
                                value={formData.amount}
                                onChange={handleChange}
                                required
                                className="w-full border rounded px-3 py-2"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-1">Description</label>
                            <input
                                type="text"
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                className="w-full border rounded px-3 py-2"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-1">Category</label>
                            <select
                                name="category"
                                value={formData.category}
                                onChange={handleChange}
                                className="w-full border rounded px-3 py-2"
                            >
                                <option value="">Select category</option>
                                <option value="housing">Housing</option>
                                <option value="food">Food</option>
                                <option value="transport">Transport</option>
                                <option value="entertainment">Entertainment</option>
                                <option value="healthcare">Healthcare</option>
                                <option value="education">Education</option>
                                <option value="shopping">Shopping</option>
                                <option value="utilities">Utilities</option>
                                <option value="savings">Savings</option>
                                <option value="other">Other</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-1">Date</label>
                            <input
                                type="date"
                                name="date"
                                value={formData.date}
                                onChange={handleChange}
                                required
                                className="w-full border rounded px-3 py-2"
                            />
                        </div>

                        <div className="col-span-2">
                            <button
                                type="submit"
                                className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
                            >
                                Add Transaction
                            </button>
                        </div>
                    </form>
                </div>

                <div className="bg-white p-6 rounded-lg shadow">
                    <h2 className="text-xl font-semibold mb-4">Transactions</h2>

                    {loading ? (
                        <p>Loading...</p>
                    ) : transactions.length === 0 ? (
                        <p className="text-gray-500">No transactions yet. Add one above!</p>
                    ) : (
                        <div className="space-y-2">
                            {transactions.map((t) => (
                                <div
                                    key={t.id}
                                    className="flex justify-between items-center border-b pb-2"
                                >
                                    <div>
                                        <p className="font-medium">{t.description || t.category}</p>
                                        <p className="text-sm text-gray-500">
                                            {t.category} • {new Date(t.date).toLocaleDateString('en-CA', { timeZone: 'UTC' })}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <span className={t.type === 'income' ? 'text-green-600 font-medium' : 'text-red-600 font-medium'}>
                                            {t.type === 'income' ? '+' : '-'}${Number(t.amount).toFixed(2)}
                                        </span>
                                        <button
                                            onClick={() => handleDelete(t.id)}
                                            className="text-red-500 hover:text-red-700 text-sm"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
            <div className="bg-white p-6 rounded-lg shadow mt-6">
                <h2 className="text-xl font-semibold mb-2">Your Financial Goals & Concerns</h2>
                <p className="text-sm text-gray-500 mb-3">
                    Tell the AI what matters to you — saving for a house, paying off debt, building an
                    emergency fund — and it will tailor the report to your situation.
                </p>
                <textarea
                    value={concerns}
                    onChange={(e) => setConcerns(e.target.value)}
                    rows={3}
                    placeholder="e.g. I want to pay off my student loans in 2 years and save for a down payment..."
                    className="w-full border rounded px-3 py-2 text-sm"
                />
                <div className="flex items-center gap-3 mt-2">
                    <button
                        onClick={handleSaveConcerns}
                        className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 text-sm"
                    >
                        Save
                    </button>
                    {concernsSaved && (
                        <span className="text-green-600 text-sm">Saved! This will be included in your next report.</span>
                    )}
                </div>
            </div>
        </div>
    )
}

export default Dashboard