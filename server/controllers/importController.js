import { parse } from 'csv-parse/sync'
import pool from '../db/pool.js'

export const importCSV = async (req, res) => {
    const { csvText, columnMap } = req.body
    const userId = req.user.id

    if (!csvText || !columnMap) {
        return res.status(400).json({ error: 'CSV text and column mapping are required.' })
    }

    try {
        const records = parse(csvText, {
            columns: true,
            skip_empty_lines: true,
            trim: true
        })

        const transactions = records
            .map(row => {
                const rawAmount = row[columnMap.amount]
                const rawDate = row[columnMap.date]
                const description = row[columnMap.description] || ''
                const category = columnMap.category ? row[columnMap.category] : 'other'

                if (!rawAmount || !rawDate) return null

                const amount = Math.abs(parseFloat(rawAmount.replace(/[$,]/g, '')))

                const type = parseFloat(rawAmount.replace(/[$,]/g, '')) < 0 ? 'expense' : 'income'

                if (isNaN(amount)) return null

                const parsedDate = new Date(rawDate)
                if (isNaN(parsedDate.getTime())) return null
                const date = parsedDate.toISOString().slice(0, 10)

                return { type, amount, description, category, date }
            })
            .filter(Boolean)

        if (transactions.length === 0) {
            return res.status(400).json({ error: 'No valid transactions found in CSV.' })
        }

        await pool.query(
            `INSERT INTO transactions (user_id, type, amount, description, category, date)
            SELECT $1, unnest($2::text[]), unnest($3::numeric[]), unnest($4::text[]), unnest($5::text[]), unnest($6::date[])`,
            [
                userId,
                transactions.map(t => t.type),
                transactions.map(t => t.amount),
                transactions.map(t => t.description),
                transactions.map(t => t.category),
                transactions.map(t => t.date)
            ]
        )

        res.json({
            message: `Successfully imported ${transactions.length} transactions.`,
            count: transactions.length
        })

    } catch (err) {
        console.error('CSV import error:', err)
        res.status(500).json({ error: 'Failed to parse or import CSV.' })
    }
}