import pool from '../db/pool.js'

export const getTransactions = async (req, res) => {
    const userId = req.user.id

    try {
        const result = await pool.query(
            'SELECT * FROM transactions WHERE user_id = $1 ORDER BY date DESC, created_at DESC',
        [userId]
        )

        res.json(result.rows)
    } catch (err) {
        console.error('Get transactions error:', err)
        res.status(500).json({ error: 'Server error fetching transactions.' })
    }
}

export const createTransaction = async (req, res) => {
    const userId = req.user.id
    const { type, amount, description, category, date, notes } = req.body

    if (!type || !amount || !date) {
        return res.status(400).json({ error: 'Type, amount, and date are required.' })
    }

    if (type !== 'income' && type !== 'expense') {
        return res.status(400).json({ error: 'Type must be income or expense.' })
    }

    try {
        const result = await pool.query(
            `INSERT INTO transactions (user_id, type, amount, description, category, date, notes)
            VALUES ($1, $2, $3, $4, $5, $6, $7)
            RETURNING *`,
            [userId, type, amount, description, category, date, notes]
        )

        res.status(201).json(result.rows[0])
    } catch (err) {
        console.error('Create transaction error:', err)
        res.status(500).json({ error: 'Server error creating transaction.' })
    }
}

export const updateTransaction = async (req, res) => {
    const userId = req.user.id
    const { id } = req.params
    const { type, amount, description, category, date, notes } = req.body

    try {
        const result = await pool.query(
            `UPDATE transactions
            SET type = $1, amount = $2, description = $3, category = $4, date = $5, notes = $6
            WHERE id = $7 AND user_id = $8
            RETURNING *`,
            [type, amount, description, category, date, notes, id, userId]
        )

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Transaction not found.' })
        }

        res.json(result.rows[0])
    } catch (err) {
        console.error('Update transaction error:', err)
        res.status(500).json({ error: 'Server error updating transaction.' })
    }
}

export const deleteTransaction = async (req, res) => {
    const userId = req.user.id
    const { id } = req.params

    try {
        const result = await pool.query(
            'DELETE FROM transactions WHERE id = $1 AND user_id = $2 RETURNING *',
            [id, userId]
        )

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Transaction not found.' })
        }

        res.json({ message: 'Transaction deleted successfully.' })
    } catch (err) {
        console.error('Delete transaction error:', err)
        res.status(500).json({ error: 'Server error deleting transaction.' })
    }
}