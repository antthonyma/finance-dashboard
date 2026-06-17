import pool from '../db/pool.js'

export const getBudgetGoals = async (req, res) => {
    const userId = req.user.id

    try {
        const result = await pool.query(
            `SELECT * FROM budget_goals WHERE user_id = $1 ORDER BY category ASC`,
            [userId]
        )
        res.json(result.rows)
    } catch (err) {
        console.error('Get budget goals error:', err)
        res.status(500).json({ error: 'Server error fetching budget goals.' })
    }
}

export const upsertBudgetGoal = async (req, res) => {
    const userId = req.user.id
    const { category, monthly_limit, month } = req.body

    if (!category || !monthly_limit || !month) {
        return res.status(400).json({ error: 'Category, monthly limit and month are required.' })
    }

    try {
        const result = await pool.query(
            `INSERT INTO budget_goals (user_id, category, monthly_limit, month)
            VALUES ($1, $2, $3, $4)
            ON CONFLICT (user_id, category, month)
            DO UPDATE SET monthly_limit = EXCLUDED.monthly_limit
            RETURNING *`,
            [userId, category, monthly_limit, month]
        )
        res.status(201).json(result.rows[0])
    } catch (err) {
        console.error('Upsert budget goal error:', err)
        res.status(500).json({ error: 'Server error saving budget goal.' })
    }
}

export const deleteBudgetGoal = async (req, res) => {
    const userId = req.user.id
    const { id } = req.params

    try {
        const result = await pool.query(
            'DELETE FROM budget_goals WHERE id = $1 AND user_id = $2 RETURNING *',
            [id, userId]
        )

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Budget goal not found.' })
        }

        res.json({ message: 'Budget goal deleted.' })
    } catch (err) {
        console.error('Delete budget goal error:', err)
        res.status(500).json({ error: 'Server error deleting budget goal.' })
    }
}