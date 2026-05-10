<div align="center">
    <img src="frontend/public/logo.png" alt="HADIR Logo" width="150">
    <h1>HADIR — Attendance Management System</h1>
    <p>A modern, full-stack employee attendance management system with photo verification, leave management, and real-time admin monitoring.</p>

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript)
![Node.js](https://img.shields.io/badge/Node.js-18+-339933?logo=node.js)
![MySQL](https://img.shields.io/badge/MySQL-8-4479A1?logo=mysql)
![Prisma](https://img.shields.io/badge/Prisma-6-2D3748?logo=prisma)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38B2AC?logo=tailwind-css)
![NestJS](https://img.shields.io/badge/NestJS-11-E0234E?logo=nestjs)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite)

</div>

---

## Overview

**HADIR** (Hadir = Present in Indonesian) is a full-stack web application designed to streamline employee attendance tracking with photo-based verification, leave management, and comprehensive admin monitoring. Built with React 19 on the frontend and NestJS on the backend, it features real-time check-in/out with camera capture, role-based access control, CSV data export, and an interactive admin dashboard with attendance analytics.

This project demonstrates full-stack TypeScript development skills including REST API design with NestJS, database modeling with Prisma ORM, complex form handling, file upload management, JWT authentication with role-based authorization, and responsive UI design with Tailwind CSS.

## Key Features

- **Authentication & Authorization:** Secure JWT-based authentication with role-based access control (Admin/Employee), account lockout after failed attempts, and protected routes.
- **Photo-Based Attendance:** Check-in and check-out with live camera capture for photo verification, supporting both upload and direct camera access.
- **Admin Dashboard:** Real-time attendance statistics with visual attendance rate indicator, employee presence summary, and daily monitoring.
- **Employee Management:** Full CRUD operations for employee data with department organization, search & filter, activation/deactivation, and CSV export.
- **Attendance Monitoring:** Comprehensive attendance records with date/department/status filtering, photo preview, and edit capabilities.
- **Leave Management:** Leave request workflow with multiple leave types (Sick, Personal, Annual), admin approval/rejection, and request history tracking.
- **Employee Dashboard:** Personal attendance overview with real-time clock, monthly statistics, attendance history, and CSV export.
- **Responsive Design:** Fully responsive interface optimized for desktop, tablet, and mobile devices.

---

## Screenshots

### 1. Login Page

Secure authentication page with email and password login, featuring demo account shortcuts for easy testing.

![Login Page](screenshot/Login%20page.png)

### 2. Admin Dashboard

Central control panel displaying today's attendance statistics, attendance rate indicator, and employee presence summary.

![Admin Dashboard](screenshot/Admin%20Dashboard.png)

### 3. Employee Check-in with Photo

Attendance check-in interface with live camera capture for photo verification and real-time clock display.

![Employee Check-in dengan Foto](screenshot/Employee%20Check-in%20dengan%20Foto.png)

### 4. Employee Dashboard

Personal attendance overview with today's status, monthly statistics, and recent attendance history.

![Employee Dashboard](screenshot/Employee%20Dashboard.png)

### 5. Employee Management

Complete employee directory with search, department filtering, and quick actions for managing employee records.

![Manajemen Karyawan](screenshot/Manajemen%20Karyawan.png)

### 6. Attendance Monitoring

Comprehensive attendance records with date, department, and status filtering, photo preview, and CSV export.

![Monitor Absensi](screenshot/Monitor%20Absensi.png)

### 7. Leave Request & Approval

Leave request workflow showing submission form and admin approval/rejection interface.

![Pengajuan & Approval Cuti](screenshot/Pengajuan%20%26%20Approval%20Cuti.png)

### 8. Leave Request Detail

Detailed view of leave requests with employee information, date range, and approval status.

![Detail Pengajuan Cuti](screenshot/Detail%20Pengajuan%20Cuti.png)

### 9. Employee Profile

Employee profile page displaying personal details, contact information, and employment data.

![Profil Employee](screenshot/Profil%20Employee.png)

### 10. Responsive Mobile View

Mobile-optimized interface showing login page and employee dashboard on smaller screens.

![Responsive Mobile 1](screenshot/Responsive%20Mobile%20(1).png)
![Responsive Mobile 2](screenshot/Responsive%20Mobile%20(2).png)

---

## Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, TypeScript, Vite 8, Tailwind CSS 4, React Router v7, React Hook Form, Zustand, Zod, Axios, Lucide React |
| **Backend** | Node.js, NestJS 11, TypeScript, Prisma ORM 6, Passport.js, Multer, class-validator, Throttler |
| **Database** | MySQL |
| **Authentication** | JWT (Passport.js), bcrypt |

---

## Installation & Setup

1. **Clone the repository:**

   ```bash
   git clone https://github.com/abcdafin/hadir-attendance-system.git
   cd hadir-attendance-system
   ```

2. **Setup Backend:**

   ```bash
   cd backend
   npm install
   ```

   _Configure your `.env` file with your MySQL credentials:_

   ```env
   DATABASE_URL="mysql://root:password@localhost:3306/hadir_db"
   JWT_SECRET=your-secret-key-minimum-64-characters
   JWT_EXPIRES_IN=1d
   PORT=3000
   UPLOAD_PATH="./uploads"
   CORS_ORIGIN="http://localhost:5173"
   ```

   ```bash
   npx prisma generate
   npx prisma db push
   npm run seed
   npm run start:dev
   ```

3. **Setup Frontend (in a new terminal):**

   ```bash
   cd frontend
   npm install
   ```

   _Create your `.env` file:_

   ```env
   VITE_API_BASE_URL=http://localhost:3000
   ```

   ```bash
   npm run dev
   ```

4. **Access the application:**
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:3000/api`

5. **Demo Accounts:**

   | Role | Email | Password |
   | --- | --- | --- |
   | Admin | admin@company.com | admin123 |
   | Employee | budi@company.com | employee123 |
   | Employee | sari@company.com | employee123 |

---

## Project Structure

```
hadir-attendance-system/
├── backend/
│   ├── src/
│   │   ├── auth/            # Authentication (login, JWT strategy, guards)
│   │   ├── attendance/      # Attendance CRUD & monitoring
│   │   ├── employees/       # Employee management
│   │   ├── leave/           # Leave request & approval
│   │   ├── settings/        # Application settings
│   │   ├── prisma/          # Prisma service module
│   │   ├── common/          # Shared DTOs & decorators
│   │   ├── app.module.ts    # Root module
│   │   └── main.ts          # Entry point
│   └── prisma/
│       ├── schema.prisma    # Database schema
│       └── seed.ts          # Database seeder
│
├── frontend/
│   ├── src/
│   │   ├── api/             # API client & endpoint modules
│   │   ├── components/      # Layout & common components
│   │   ├── pages/           # All page components (auth, admin, employee)
│   │   ├── hooks/           # Custom React hooks
│   │   ├── store/           # Zustand auth store
│   │   ├── router/          # React Router configuration
│   │   ├── types/           # TypeScript type definitions
│   │   ├── utils/           # Utility functions
│   │   └── App.tsx          # Main app with layout
│   └── public/
│       └── logo.png         # HADIR logo
│
└── screenshot/              # Application screenshots
```

---

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/auth/login` | Login & get JWT token |
| GET | `/api/auth/profile` | Get current user profile |
| GET | `/api/attendance` | List attendance records |
| POST | `/api/attendance/check-in` | Check-in with photo |
| POST | `/api/attendance/check-out` | Check-out with photo |
| GET | `/api/attendance/today` | Get today's attendance |
| GET | `/api/attendance/export` | Export attendance as CSV |
| GET | `/api/employees` | List all employees |
| POST | `/api/employees` | Create new employee |
| GET | `/api/employees/:id` | Get employee detail |
| PUT | `/api/employees/:id` | Update employee |
| DELETE | `/api/employees/:id` | Delete employee |
| GET | `/api/leave` | List leave requests |
| POST | `/api/leave` | Submit leave request |
| PATCH | `/api/leave/:id/status` | Approve/reject leave |
| GET | `/api/settings` | Get application settings |
| PUT | `/api/settings` | Update settings |

---

<div align="center">
    <i>Built by <a href="https://github.com/abcdafin">abcdafin</a></i>
</div>
