import Groq from 'groq-sdk'
import pool from '../db/pool.js'
import dotenv from 'dotenv'
dotenv.config()

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })

export const generateReport = async (req, res) => {
    const userId = req.user.id

    try {
        const userResult = await pool.query(
            'SELECT full_name, currency, financial_concerns FROM users WHERE id = $1',
            [userId]
        )
        const user = userResult.rows[0]

        const txResult = await pool.query(
            'SELECT type, amount, description, category, date FROM transactions WHERE user_id = $1 ORDER BY date DESC',
            [userId]
        )
        const transactions = txResult.rows

        const budgetResult = await pool.query(
            'SELECT category, monthly_limit, month FROM budget_goals WHERE user_id = $1',
            [userId]
        )
        const budgetGoals = budgetResult.rows

        if (transactions.length === 0) {
            return res.status(400).json({
                error: 'Add some transactions first before generating a report.'
            })
        }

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

        const categoryBreakdown = transactions
            .filter(t => t.type === 'expense')
            .reduce((acc, t) => {
                const cat = t.category || 'uncategorized'
                acc[cat] = (acc[cat] || 0) + Number(t.amount)
                return acc
            }, {})

        const categoryString = Object.entries(categoryBreakdown)
            .map(([cat, amount]) => `    - ${cat}: $${amount.toFixed(2)}`)
            .join('\n')

        const budgetString = budgetGoals.length > 0
            ? budgetGoals.map(g =>
                    `    - ${g.category}: $${g.monthly_limit} limit`
                ).join('\n')
            : '    None set.'

        const prompt = `
You are a knowledgeable, friendly personal finance advisor. Analyze the following financial data and generate a detailed, personalized financial health report.

USER PROFILE:
- Name: ${user.full_name}
- Currency: ${user.currency || 'CAD'}
- Personal financial concerns: ${user.financial_concerns || 'None specified'}

FINANCIAL SUMMARY:
- Total Income: $${totalIncome.toFixed(2)}
- Total Expenses: $${totalExpenses.toFixed(2)}
- Net Balance: $${netBalance.toFixed(2)}
- Savings Rate: ${savingsRate}%

SPENDING BY CATEGORY:
${categoryString}

MONTHLY BUDGET GOALS:
${budgetString}

RECENT TRANSACTIONS (last 10):
${transactions.slice(0, 10).map(t =>
    `    - ${t.date}: ${t.type === 'income' ? '+' : '-'}$${Number(t.amount).toFixed(2)} (${t.category || 'uncategorized'}) ${t.description}`
).join('\n')}

Please write a comprehensive financial health report that includes:

1. **Overall Financial Health Assessment** — a clear summary of where they stand
2. **Spending Analysis** — what their spending patterns reveal, which categories stand out
3. **Savings & Income Evaluation** — is their savings rate healthy? What does their income situation look like?
4. **Budget Goal Performance** — how are they tracking against their goals?
5. **Top 5 Specific Recommendations** — concrete, actionable steps they can take right now
6. **Encouragement & Next Steps** — end with something motivating and a clear priority to focus on first

Do not include a sign-off, signature, or "Best regards" at the end. End the report after the encouragement section.

Write in a warm, direct, and professional tone. Use the user's name. Be specific with numbers from their data. Do not use vague generic advice — every recommendation should reference their actual financial situation.
        `.trim()

        const completion = await groq.chat.completions.create({
            model: 'llama-3.3-70b-versatile',
            messages: [
                {
                    role: 'user',
                    content: prompt
                }
            ],
            max_tokens: 1500,
            temperature: 0.7
        })

        const report = completion.choices[0].message.content

        res.json({ report })

    } catch (err) {
        console.error('Report generation error:', err)
        res.status(500).json({ error: 'Failed to generate report.' })
    }
}