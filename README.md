BriefReady
BriefReady is an AI-powered web application that helps freelancers and development teams turn unclear client requests into clear, organized project briefs.
Features
User signup, login, and password reset
Dashboard for managing projects
AI-powered client requirement analysis
Separate confirmed, unclear, and missing requirements
Project risk identification
Questions to ask clients
Save project analyses
Tech Stack
Frontend: React, TypeScript, Vite, Tailwind CSS
Backend: Node.js, Express, TypeScript
Authentication & Database: Supabase
AI: OpenAI API (optional)
Project Structure
BriefReady/
├── frontend/
│   └── src/
│       ├── auth/
│       ├── components/
│       ├── lib/
│       └── pages/
├── backend/
│   └── src/
│       ├── middleware/
│       ├── routes/
│       └── services/
└── supabase/
    └── schema.sql
Installation
1. Clone the repository
cd BriefReady
2. Set up the backend
cd backend
npm install
Create a .env file using .env.example and add your Supabase settings. Add an AI API key to enable live AI analysis.
Start the backend:
npm run dev
3. Set up the frontend
Open another terminal:
cd frontend
npm install
Create a .env file using .env.example and add your Supabase project URL and anon key.
Start the frontend:
npm run dev
Database Setup
Run supabase/schema.sql in the Supabase SQL Editor to create the projects table and its access policies.
Security
Keep API keys and private credentials in backend environment variables. Never commit .env files or expose secret keys in frontend code.
License
Add a license file if you intend to distribute this project as open source.

Contributor: 1)Aditi Kiran Jori 
2)Vaishanavi Dhonnar 
