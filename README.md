# HR Cloud – Employee Productivity Platform

A full-stack HR management system with employee and admin dashboards for managing employees, leave, timesheets, holidays, projects, and payroll.

## Tech Stack

### Server
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB (via Mongoose)
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcryptjs
- **Dev Tools**: nodemon

### Client
- **Framework**: React 18
- **Build Tool**: Vite
- **Routing**: react-router-dom
- **HTTP Client**: Axios
- **Styling**: TailwindCSS

## Project Structure

```
hr-cloud/
├── client/                 # React frontend
│   ├── src/
│   │   ├── pages/         # Page components
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── AdminDashboard.jsx
│   │   │   ├── EmployeeDashboard.jsx
│   │   │   ├── EmployeeManagement.jsx
│   │   │   ├── LeavePage.jsx
│   │   │   ├── LeaveApproval.jsx
│   │   │   ├── TimesheetPage.jsx
│   │   │   ├── TimesheetApproval.jsx
│   │   │   ├── HolidayManagement.jsx
│   │   │   ├── HolidaysPage.jsx
│   │   │   ├── ProjectManagement.jsx
│   │   │   ├── PayrollPage.jsx
│   │   │   ├── PayrollManagement.jsx
│   │   │   └── TemplatesPage.jsx
│   │   ├── services/      # API calls
│   │   ├── utils/          # Utilities
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
├── server/                 # Express backend
│   ├── config/
│   │   └── db.js           # MongoDB connection
│   ├── controllers/        # Route handlers
│   │   ├── authController.js
│   │   ├── employeeController.js
│   │   ├── leaveController.js
│   │   ├── timesheetController.js
│   │   ├── attendanceController.js
│   │   ├── holidayController.js
│   │   ├── projectController.js
│   │   └── payrollController.js
│   ├── routes/             # API routes
│   ├── seed.js             # Database seeder
│   ├── server.js           # Entry point
│   └── package.json
│
└── README.md
```

## Features

### Authentication
- **Login/Register** - Users can register and login with email/password, JWT tokens are used for session management and role-based access control.

### Employee Portal
- **Dashboard** - Overview showing quick stats, recent activities, and summary of leave/timesheet status.
- **Leave Management** - Submit leave requests with dates and reason, view own leave history and remaining balance.
- **Timesheet** - Log daily work hours with project and task details, track work done per day.
- **Holidays** - View company holidays and planned leave days on a calendar.
- **Projects** - View assigned projects and tasks, see project status and deadlines.
- **Payroll** - View salary details, payslips, and payment history.

### Admin Portal
- **Employee Management** - Create, view, update, and deactivate employee records; assign roles and departments.
- **Leave Approval** - Review and approve/reject employee leave requests, manage leave quotas.
- **Timesheet Approval** - Review submitted timesheets, approve work hours for payroll processing.
- **Holiday Management** - Add, edit, and remove company holidays; set holiday calendar.
- **Project Management** - Create projects, assign employees, set deadlines and track progress.
- **Payroll Management** - Generate payroll records, manage salary structures, process payments.

## Getting Started

### Prerequisites
- Node.js
- MongoDB (local or Atlas)

### Installation

1. **Server Setup**
   ```bash
   cd server
   cp .env.example .env
   # Edit .env with your MongoDB URI and JWT_SECRET
   npm install
   npm run seed
   npm run dev
   ```

2. **Client Setup**
   ```bash
   cd client
   npm install
   npm run dev
   ```

### Demo Credentials
- **Admin**: admin@hrcloud.com / admin123
- **Employees**: employee1@hrcloud.com ... employee5@hrcloud.com / password123

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login user

### Employees
- `GET /api/employees?q=&page=&limit=` - List employees (admin)
- `GET /api/employees/:id/profile` - Profile + recent activity (admin)
- `POST /api/employees` - Create employee (admin)
- `PUT /api/employees/:id` - Update employee (admin)
- `DELETE /api/employees/:id` - Delete employee (admin)

### Leave
- `GET /api/leave/me` - My leaves
- `GET /api/leave/all` - All leaves (admin)
- `POST /api/leave` - Submit leave request
- `PUT /api/leave/:id/approve` - Approve leave (admin)
- `PUT /api/leave/:id/reject` - Reject leave (admin)

### Timesheet
- `GET /api/timesheet/me` - My timesheets
- `GET /api/timesheet/all` - All timesheets (admin)
- `POST /api/timesheet` - Submit timesheet
- `PUT /api/timesheet/:id/approve` - Approve timesheet (admin)
- `PUT /api/timesheet/:id/reject` - Reject timesheet (admin)

### Holidays
- `GET /api/holidays` - List holidays
- `POST /api/holidays` - Create holiday
- `DELETE /api/holidays/:id` - Delete holiday

### Projects
- `GET /api/projects` - List projects
- `POST /api/projects` - Create project

### Payroll
- `GET /api/payroll/me` - My payroll
- `GET /api/payroll/all` - All payroll (admin)
- `GET /api/payroll/:employeeId` - Payroll by employee (admin)
- `POST /api/payroll/generate` - Generate payroll (admin)

### Attendance
- `GET /api/attendance?employeeId=&from=&to=&page=&limit=` - Attendance filters (admin)
- `GET /api/attendance/me` - My attendance
- `GET /api/attendance/summary` - Attendance summary (employee)
- `POST /api/attendance/checkin` - Check-in
- `POST /api/attendance/checkout` - Check-out

### Admin
- `GET /api/admin/stats` - Admin dashboard stats
