# Campus Event & Performance Management Portal

A full-stack MERN web application for managing **Academic Conferences**, **Cultural Fests**, **Attendee Registrations**, **Solo/Group Performer Applications**, **Stage Time-Slot Tracking**, **Admin Recharts Analytics**, **Email Notifications**, and a live **AI Chat Assistant**.

## Tech Stack
- **Frontend:** React 18, Vite, React Router, Tailwind CSS, Recharts, Axios, Lucide Icons
- **Backend:** Node.js, Express.js, JWT Authentication, Bcryptjs, Nodemailer
- **Database:** MongoDB Atlas (Mongoose ODM)

## Key Features
- **Automatic Event Status:** Live / Upcoming / Past status computed from event start & end times.
- **Event Discovery & Filtering:** Search by title/venue/keyword, filter by category (`Conference` / `Cultural`) and status.
- **Attendee Registration:** Capacity-checked, duplicate-free registration with instant ticket IDs & confirmation notifications.
- **Solo & Group Performer Applications:** Dynamic add/remove group members, stage slot tracking, and approval/rejection workflow with email alerts.
- **Admin Dashboard:** Event & session creation, Stage Time-Slot Tracker (`allocated vs event window`), Registered Attendees viewer, and Recharts Analytics (`BarChart` & `PieChart`).
- **AI Chat Assistant:** Answers student queries using live MongoDB events & sessions (with optional OpenAI integration).

## Getting Started

1. **Install dependencies** (in `backend/` and `frontend/`):
   ```bash
   cd backend && npm install
   cd ../frontend && npm install
   ```

2. **Configure environment variables:**
   Copy `backend/.env.example` to `backend/.env` and set your `DATABASE_URL` / `MONGO_URI`, `JWT_SECRET`, and optional SMTP/OpenAI keys.

3. **Seed sample data:**
   ```bash
   npm run seed
   ```

4. **Run both backend and frontend:**
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5000`

## Demo Credentials
- **Admin:** `admin@campus.edu` / `password123`
- **Student:** `student@campus.edu` / `password123`
