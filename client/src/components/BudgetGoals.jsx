import { useState } from 'react'
import api from '../services/api'

const CATEGORIES = [
    'housing', 'food', 'transport', 'entertainment',
    'healthcare', 'education', 'shopping', 'utilities', 'savings', 'other'
]

const BudgetGoals = ({ goals, transactions, onGoalsChange }) => {
    const [showForm, setShowForm] = useState(false)
    const [formData, setFormData] = useState({
        category: 'food',
        monthly_limit: '',
        month: new Date().toISOString().slice(0, 7)
    })

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        try {
            await api.post('/budget', {
                ...formData,
                month: `${formData.month}-01`
            })
            setShowForm(false)
            onGoalsChange()
        } catch (err) {
            console.error('Failed to save budget goal:', err)
        }
    }

    const handleDelete = async (id) => {
        try {
            await api.delete(`/budget/${id}`)
            onGoalsChange()
        } catch (err) {
            console.error('Failed to delete budget goal:', err)
        }
    }

    return (
        <div className="bg-white p-6 rounded-lg shadow mb-6">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">Budget Goals</h2>
                <button
                    onClick={() => setShowForm(!showForm)}
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 text-sm"
                >
                    {showForm ? 'Cancel' : '+ Add Goal'}
                </button>
            </div>

            {showForm && (
                <form onSubmit={handleSubmit} className="grid grid-cols-3 gap-4 mb-6 p-4 bg-gray-50 rounded">
                    <div>
                        <label className="block text-sm font-medium mb-1">Category</label>
                        <select
                            name="category"
                            value={formData.category}
                            onChange={handleChange}
                            className="w-full border rounded px-3 py-2"
                        >
                            {CATEGORIES.map(cat => (
                                <option key={cat} value={cat}>
                                    {cat.charAt(0).toUpperCase() + cat.slice(1)}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Monthly Limit ($)</label>
                        <input
                            type="number"
                            name="monthly_limit"
                            step="0.01"
                            value={formData.monthly_limit}
                            onChange={handleChange}
                            required
                            placeholder="e.g. 500"
                            className="w-full border rounded px-3 py-2"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Month</label>
                        <input
                            type="month"
                            name="month"
                            value={formData.month}
                            onChange={handleChange}
                            required
                            className="w-full border rounded px-3 py-2"
                        />
                    </div>

                    <div className="col-span-3">
                        <button
                            type="submit"
                            className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700"
                        >
                            Save Goal
                        </button>
                    </div>
                </form>
            )}

            {goals.length === 0 ? (
                <p className="text-gray-500 text-sm">No budget goals set. Add one to get started!</p>
            ) : (
                <div className="space-y-4">
                    {goals.map(goal => (
                        <div key={goal.id}>
                            <div className="flex justify-between items-center mb-1">
                                <div className="flex items-center gap-2">
                                    <span className="font-medium capitalize">{goal.category}</span>
                                    {goal.over && (
                                        <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded">
                                            Over budget!
                                        </span>
                                    )}
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="text-sm text-gray-600">
                                        ${goal.spent.toFixed(2)} / ${goal.limit.toFixed(2)}
                                    </span>
                                    <button
                                        onClick={() => handleDelete(goal.id)}
                                        className="text-red-500 hover:text-red-700 text-xs"
                                    >
                                        Remove
                                    </button>
                                </div>
                            </div>

                            <div className="w-full bg-gray-200 rounded-full h-3">
                                <div
                                    className={`h-3 rounded-full transition-all duration-300 ${
                                        goal.over ? 'bg-red-500' : goal.percentage > 80 ? 'bg-yellow-400' : 'bg-green-500'
                                    }`}
                                    style={{ width: `${goal.percentage}%` }}
                                />
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}

export default BudgetGoals