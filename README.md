
# Event Management System

A full-stack web application built using **React (frontend)**, **Node.js with Bun runtime (backend)**, and **MySQL (database)** for managing events efficiently. It allows users to **create, manage, and discover events**, along with **ticketing and attendee engagement features**.

---

## 🚀 Features

- **User Authentication & Authorization**
  - Email/Password authentication
  - Social login (Google, Facebook)
  - JWT-based authentication for secure sessions

- **Event Creation & Management**
  - Create events with title, description, date, time, and location
  - Set privacy settings and ticket pricing
  - Update event details anytime

- **Event Dashboard**
  - Track ticket sales and attendee lists
  - Send notifications and communicate with attendees

- **Event Discovery**
  - Search events by location, date, category, or keyword
  - Apply filters and sorting options

- **Ticketing & Registration**
  - Secure ticket booking and registration
  - Multiple ticket types and payment integration

- **Attendee Engagement**
  - Discussion forums, polls, and live Q&A
  - Feedback collection and analytics

---

## 🛠️ Tech Stack

- **Frontend:** React + Vite, TailwindCSS / Bootstrap
- **Backend:** Node.js (with Bun runtime), Express.js
- **Database:** MySQL
- **Authentication:** JWT, Passport.js, Google OAuth
- **Deployment:** PM2 + Bun on server

---

## ⚙️ Installation & Setup

### 1️⃣ Clone the repository
```bash
git clone https://github.com/your-username/event-management-system.git
cd event-management-system
```

### 2️⃣ Backend Setup (Node + Bun)
```bash
cd backend
bun install
```

Create a `.env` file in the **backend/** directory:
```
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=yourpassword
DB_NAME=event_management
JWT_SECRET=your_jwt_secret
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
```

Run the backend server:
```bash
bun run server.js
```

### 3️⃣ Frontend Setup (React)
```bash
cd frontend
bun install
bun run dev
```

---

## 🗄️ Database Setup (MySQL)
Run the following commands in MySQL:
```sql
CREATE DATABASE event_management;
```

---

## ✅ API Endpoints

- `POST /api/auth/register` – Register user
- `POST /api/auth/login` – Login user
- `GET /api/events` – Fetch all events
- `POST /api/events` – Create event
- `GET /api/events/:id` – Event details
- `POST /api/tickets` – Book ticket

---

## 🔒 Security Features

- JWT authentication for all protected routes
- Input validation using **express-validator**
- Secure password hashing with **bcrypt**
- HTTPS support for production


## 📜 License
This project is licensed under the **MIT License**.

### ✅ Developed with ❤️ using Bun, Node.js, React, and MySQL
