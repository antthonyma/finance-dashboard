import dotenv from 'dotenv'
dotenv.config()
import express from 'express'
import cors from 'cors'

const app = express()

app.use(cors({ origin: 'http://localhost:5173' }))

app.use(express.json())

const PORT = process.env.PORT || 5000

app.get('/api/health', (req, res) => {
    res.json({ message: 'Server is running!' })
})

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`)
})