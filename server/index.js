import dotenv from 'dotenv'
dotenv.config()

import express from 'express'
import cors from 'cors'

import authRoutes from './routes/auth.js'
import transactionRoutes from './routes/transactions.js'
import budgetRoutes from './routes/budget.js'
import importRoutes from './routes/import.js'
import reportRoutes from './routes/report.js'

const app = express()

app.use(cors({
    origin: [
        'http://localhost:5173',
        process.env.FRONTEND_URL
    ].filter(Boolean)
}))
app.use(express.json())

app.use('/api/auth', authRoutes)
app.use('/api/transactions', transactionRoutes)
app.use('/api/budget', budgetRoutes)
app.use('/api/import', importRoutes)
app.use('/api/report', reportRoutes)

app.get('/api/health', (req, res) => {
    res.json({ message: 'Server is running!' })
})

const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`)
})