# Finance Dashboard

A full-stack personal finance application built with React, Node.js, PostgreSQL, and AI.

## Features
- **Authentication** — secure signup/login with JWT and bcrypt password hashing
- **Transaction Tracking** — add, view, and delete income and expense entries
- **Data Visualization** — spending by category (pie chart) and income vs expenses by month (bar chart)
- **Budget Goals** — set monthly spending limits per category with live progress bars
- **CSV Import** — upload bank export files with automatic column mapping
- **AI Financial Report** — personalized financial health analysis and recommendations powered by Groq (LLaMA 3.3 70B)

## Tech Stack
**Frontend:** React, Vite, Tailwind CSS, Recharts
**Backend:** Node.js, Express
**Database:** PostgreSQL (Supabase)
**AI:** Groq API (LLaMA 3.3 70B)
**Deployment:** Vercel (frontend), Render (backend)

## Live Demo
[Insert your Vercel URL here]

## Local Development

### Prerequisites
- Node.js 18+
- A Supabase account
- A Groq API key

### Setup
1. Clone the repo
2. In the `server/` folder create a `.env` file with your `DATABASE_URL`, `JWT_SECRET`, and `GROQ_API_KEY`
3. In the `client/` folder create a `.env` file with `VITE_API_URL=http://localhost:5000/api`
4. Run `npm install` in both `client/` and `server/`
5. Run `node index.js` in `server/` and `npm run dev` in `client/`