import pool from '../db/pool.js'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import dotenv from 'dotenv'
dotenv.config()

export const signup = async (req, res) => {
    const { email, password, full_name } = req.body

    if (!email || !password || !full_name) {
        return res.status(400).json({ error: 'Email, password and name are required.' })
    }

    try {
        const existingUser = await pool.query(
            'SELECT id FROM users WHERE email = $1',
            [email]
        )

        if (existingUser.rows.length > 0) {
            return res.status(409).json({ error: 'An account with this email already exists.' })
        }

        const password_hash = await bcrypt.hash(password, 12)

        const result = await pool.query(
            `INSERT INTO users (email, password_hash, full_name)
            VALUES ($1, $2, $3)
            RETURNING id, email, full_name, currency, created_at`,
            [email, password_hash, full_name]
        )

        const user = result.rows[0]

        const token = jwt.sign(
            { id: user.id, email: user.email },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        )

        res.status(201).json({ token, user })

    } catch (err) {
        console.error('Signup error:', err)
        res.status(500).json({ error: 'Server error during signup.' })
    }
}

export const login = async (req, res) => {
    const { email, password } = req.body

    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required.' })
    }

    try {
        const result = await pool.query(
            'SELECT * FROM users WHERE email = $1',
            [email]
        )

        if (result.rows.length === 0) {
            return res.status(401).json({ error: 'Invalid email or password.' })
        }

        const user = result.rows[0]

        const passwordMatch = await bcrypt.compare(password, user.password_hash)

        if (!passwordMatch) {
            return res.status(401).json({ error: 'Invalid email or password.' })
        }

        const token = jwt.sign(
            { id: user.id, email: user.email },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        )

        res.json({
            token,
            user: {
                id: user.id,
                email: user.email,
                full_name: user.full_name,
                currency: user.currency
            }
        })

    } catch (err) {
        console.error('Login error:', err)
        res.status(500).json({ error: 'Server error during login.' })
    }
}

export const updateConcerns = async (req, res) => {
    const userId = req.user.id
    const { financial_concerns } = req.body

    try {
        await pool.query(
            'UPDATE users SET financial_concerns = $1 WHERE id = $2',
            [financial_concerns, userId]
        )
        res.json({ message: 'Financial concerns updated.' })
    } catch (err) {
        console.error('Update concerns error:', err)
        res.status(500).json({ error: 'Failed to update concerns.' })
    }
}