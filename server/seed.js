require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('./models/User');
const EmployeeProfile = require('./models/EmployeeProfile');
const Attendance = require('./models/Attendance');
const Timesheet = require('./models/Timesheet');
const Leave = require('./models/Leave');
const Holiday = require('./models/Holiday');
const Payroll = require('./models/Payroll');
const Project = require('./models/Project');
const AuditLog = require('./models/AuditLog');

const connectDB = require('./config/db');

const employees = [
  { name: 'John Smith', email: 'employee1@hrcloud.com', department: 'Engineering', dob: '1990-05-15', doj: '2022-01-10', baseSalary: 75000 },
  { name: 'Sarah Johnson', email: 'employee2@hrcloud.com', department: 'Engineering', dob: '1992-08-22', doj: '2022-03-15', baseSalary: 68000 },
  { name: 'Michael Brown', email: 'employee3@hrcloud.com', department: 'HR', dob: '1988-11-30', doj: '2021-06-01', baseSalary: 55000 },
  { name: 'Emily Davis', email: 'employee4@hrcloud.com', department: 'Finance', dob: '1995-02-14', doj: '2023-02-20', baseSalary: 62000 },
  { name: 'David Wilson', email: 'employee5@hrcloud.com', department: 'Marketing', dob: '1991-07-08', doj: '2022-09-05', baseSalary: 58000 },
  { name: 'Lisa Anderson', email: 'employee6@hrcloud.com', department: 'Engineering', dob: '1993-12-01', doj: '2023-04-10', baseSalary: 70000 },
  { name: 'James Taylor', email: 'employee7@hrcloud.com', department: 'Design', dob: '1994-06-18', doj: '2023-06-01', baseSalary: 52000 },
  { name: 'Jennifer Martinez', email: 'employee8@hrcloud.com', department: 'Finance', dob: '1989-09-25', doj: '2021-11-15', baseSalary: 65000 },
  { name: 'Mohammad AneeQ', email: 'employee9@hrcloud.com', department: 'Engineering', dob: '1995-03-15', doj: '2024-01-15', baseSalary: 72000 },
  { name: 'Mohan Kumar', email: 'employee10@hrcloud.com', department: 'Engineering', dob: '1992-07-20', doj: '2024-03-01', baseSalary: 68000 }
];

const holidays = [
  { title: "New Year's Day", date: '2025-01-01' },
  { title: 'Republic Day', date: '2025-01-26' },
  { title: 'Good Friday', date: '2025-03-29' },
  { title: 'Tamil New Year', date: '2025-04-14' },
  { title: 'May Day', date: '2025-05-01' },
  { title: 'Independence Day', date: '2025-08-15' },
  { title: 'Gandhi Jayanti', date: '2025-10-02' },
  { title: 'Diwali', date: '2025-10-20' },
  { title: "Children's Day", date: '2025-11-14' },
  { title: 'Christmas', date: '2025-12-25' },
  { title: "New Year's Day", date: '2026-01-01' },
  { title: 'Republic Day', date: '2026-01-26' }
];

const projects = [
  { projectName: 'HR Dashboard', moduleName: 'Analytics Module', phase: 'Development', comment: 'Building analytics dashboard for HR metrics' },
  { projectName: 'Employee Portal', moduleName: 'Profile Module', phase: 'Testing', comment: 'Employee self-service portal' },
  { projectName: 'Payroll Automation', moduleName: 'Salary Module', phase: 'Development', comment: 'Automated payroll processing system' },
  { projectName: 'Timesheet Tracker', moduleName: 'Time Tracking', phase: 'Development', comment: 'Track employee work hours' },
  { projectName: 'Mobile App', moduleName: 'User Interface', phase: 'Planning', comment: 'Mobile application for employees' },
  { projectName: 'API Gateway', moduleName: 'Authentication', phase: 'Development', comment: 'Centralized auth service' }
];

const seed = async () => {
  try {
    await connectDB();
    console.log('Connected to MongoDB');

    await User.deleteMany({});
    await EmployeeProfile.deleteMany({});
    await Attendance.deleteMany({});
    await Timesheet.deleteMany({});
    await Leave.deleteMany({});
    await Holiday.deleteMany({});
    await Payroll.deleteMany({});
    await Project.deleteMany({});
    await AuditLog.deleteMany({});
    console.log('Cleared existing data');

    const hashedPassword = await bcrypt.hash('password123', 10);
    const adminPassword = await bcrypt.hash('admin123', 10);

    const generateEmployeeId = (name) => {
      const parts = name.toUpperCase().split(' ');
      const initials = parts.map(p => p.charAt(0)).join('').slice(0, 3);
      const random = Math.floor(Math.random() * 900) + 100;
      return `${initials}-${random}`;
    };

    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@hrcloud.com',
      password: adminPassword,
      role: 'admin'
    });
    await EmployeeProfile.create({
      userId: admin._id,
      employeeId: 'ADM-000',
      name: admin.name,
      email: admin.email,
      role: 'admin',
      department: 'Admin',
      dateOfBirth: new Date('1985-03-15'),
      dateOfJoining: new Date('2020-01-01')
    });
    console.log('Created admin user');

    const employeeUsers = [];
    const employeeDataMap = {};
    const usedEmployeeIds = new Set(['ADM-000']);
    
    for (const emp of employees) {
      let employeeId;
      do {
        employeeId = generateEmployeeId(emp.name);
      } while (usedEmployeeIds.has(employeeId));
      usedEmployeeIds.add(employeeId);

      const user = await User.create({
        name: emp.name,
        email: emp.email,
        password: hashedPassword,
        role: 'employee'
      });
      await EmployeeProfile.create({
        userId: user._id,
        employeeId: employeeId,
        name: emp.name,
        email: emp.email,
        role: 'employee',
        department: emp.department,
        dateOfBirth: new Date(emp.dob),
        dateOfJoining: new Date(emp.doj)
      });
      employeeUsers.push(user);
      employeeDataMap[user._id.toString()] = { ...emp, base: emp.baseSalary, employeeId };
      console.log(`Created employee: ${emp.name} (${employeeId})`);
    }

    const today = new Date();
    const randomBetween = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

    const randomTimeBetween = (date, startHour, startMinute, endHour, endMinute) => {
      const start = startHour * 60 + startMinute;
      const end = endHour * 60 + endMinute;
      const minutes = randomBetween(start, end);
      const hours = Math.floor(minutes / 60);
      const mins = minutes % 60;
      return new Date(date.getFullYear(), date.getMonth(), date.getDate(), hours, mins, 0, 0);
    };

    const getHolidayDates = () => {
      return holidays.map(h => {
        const d = new Date(h.date);
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      });
    };
    const holidayDates = getHolidayDates();

    const isHoliday = (date) => {
      const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      return holidayDates.includes(dateStr);
    };

    const months = [];
    for (let i = 5; i >= 0; i--) {
      months.push(new Date(today.getFullYear(), today.getMonth() - i, 1));
    }

    const employeePatterns = {};
    for (const user of employeeUsers) {
      employeePatterns[user._id.toString()] = {
        typicalCheckIn: 9 + Math.random() * 0.5,
        punctuality: Math.random(),
        absentRate: 0.02 + Math.random() * 0.05,
        leavePropensity: Math.random() * 0.3
      };
    }

    for (const user of employeeUsers) {
      const userId = user._id.toString();
      const pattern = employeePatterns[userId];
      const empData = employeeDataMap[userId];
      const doj = new Date(empData.doj);

      for (const monthStart of months) {
        const year = monthStart.getFullYear();
        const monthIndex = monthStart.getMonth();
        
        const monthStartDate = new Date(year, monthIndex, 1);
        if (monthStartDate < new Date(doj.getFullYear(), doj.getMonth(), 1)) continue;
        
        const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
        
        const isCurrentMonth = year === today.getFullYear() && monthIndex === today.getMonth();
        const maxDay = isCurrentMonth ? today.getDate() : daysInMonth;

        for (let day = 1; day <= maxDay; day++) {
          const date = new Date(year, monthIndex, day);
          
          if (date < doj) continue;
          const dayOfWeek = date.getDay();

          if (dayOfWeek === 0 || dayOfWeek === 6) continue;
          if (isHoliday(date)) continue;

          const dateStr = date.toDateString();
          const isMonday = dayOfWeek === 1;
          const roll = Math.random();
          
          let status = 'present';
          
          if (pattern.absentRate > 0.07 && roll < pattern.absentRate) {
            status = 'absent';
          } else if (isMonday && roll < 0.15) {
            status = Math.random() > 0.5 ? 'leave' : 'absent';
          }

          let checkIn = null;
          let checkOut = null;
          let totalHours = 0;

          if (status === 'present') {
            const isLate = pattern.punctuality < 0.7 && Math.random() < 0.25;
            if (isLate) {
              checkIn = randomTimeBetween(date, 9, 15, 10, 30);
            } else {
              checkIn = randomTimeBetween(date, 8, 50, 9, 15);
            }
            
            const workStyle = Math.random();
            if (workStyle < 0.6) {
              checkOut = randomTimeBetween(date, 17, 30, 18, 15);
            } else if (workStyle < 0.85) {
              checkOut = randomTimeBetween(date, 18, 0, 19, 0);
            } else {
              checkOut = randomTimeBetween(date, 16, 30, 17, 15);
            }
            
            totalHours = Number(((checkOut - checkIn) / (1000 * 60 * 60)).toFixed(2));
          }

          if (status === 'halfDay') {
            checkIn = randomTimeBetween(date, 9, 0, 10, 30);
            checkOut = randomTimeBetween(date, 13, 0, 14, 30);
            totalHours = Number(((checkOut - checkIn) / (1000 * 60 * 60)).toFixed(2));
          }

          if (status === 'leave') {
            checkIn = null;
            checkOut = null;
            totalHours = 0;
          }

          await Attendance.create({
            employeeId: user._id,
            date: new Date(year, monthIndex, day, 0, 0, 0, 0),
            checkIn,
            checkOut,
            totalHours,
            status
          });
        }
      }
    }

    console.log('Created 6 months of attendance records');

    const timesheetStatuses = ['pending', 'approved', 'rejected'];
    const timesheetProjects = ['HR Dashboard', 'Employee Portal', 'Payroll Automation', 'Timesheet Tracker', 'Mobile App', 'API Gateway'];
    const modules = ['Frontend', 'Backend', 'Database', 'Testing', 'Documentation', 'UI Design', 'API Development'];
    const phases = ['Planning', 'Development', 'Testing', 'Deployment', 'Maintenance'];

    for (const user of employeeUsers) {
      const count = 15 + Math.floor(Math.random() * 20);
      for (let i = 0; i < count; i++) {
        const date = new Date(today);
        date.setDate(date.getDate() - randomBetween(1, 180));

        const dayOfWeek = date.getDay();
        if (dayOfWeek === 0 || dayOfWeek === 6) continue;
        if (isHoliday(date)) continue;

        const status = timesheetStatuses[Math.floor(Math.random() * timesheetStatuses.length)];
        const baseData = {
          employeeId: user._id,
          project: timesheetProjects[Math.floor(Math.random() * timesheetProjects.length)],
          module: modules[Math.floor(Math.random() * modules.length)],
          phase: phases[Math.floor(Math.random() * phases.length)],
          date: date,
          hours: randomBetween(4, 10),
          comment: ['Feature implementation', 'Bug fix', 'Code review', 'Testing', 'Documentation update', 'Meeting', 'Refactoring'][Math.floor(Math.random() * 7)],
          status
        };

        if (status === 'approved') {
          baseData.approvedBy = admin._id;
          const approvalDate = new Date(date);
          approvalDate.setDate(approvalDate.getDate() + randomBetween(1, 3));
          baseData.approvedAt = approvalDate;
        }
        if (status === 'rejected') {
          baseData.rejectedBy = admin._id;
          const rejectionDate = new Date(date);
          rejectionDate.setDate(rejectionDate.getDate() + randomBetween(1, 2));
          baseData.rejectedAt = rejectionDate;
          baseData.rejectionReason = ['Insufficient details', 'Missing documentation', 'Wrong project allocation', 'Hours exceed limit'][Math.floor(Math.random() * 4)];
        }

        await Timesheet.create(baseData);
      }
    }
    console.log('Created timesheet records');

    const leaveTypes = ['casual', 'sick', 'paid', 'compoff'];
    const leaveStatuses = ['pending', 'approved', 'rejected'];
    const leaveReasons = [
      'Family function',
      'Medical checkup',
      'Personal work',
      'Vacation',
      'Sick leave',
      'Wedding attendance',
      'Home relocation',
      'Personal emergency'
    ];

    for (const user of employeeUsers) {
      const numLeaves = 4 + Math.floor(Math.random() * 5);
      for (let i = 0; i < numLeaves; i++) {
        const fromDate = new Date(today);
        fromDate.setDate(fromDate.getDate() - randomBetween(10, 150));
        
        const dayOfWeek = fromDate.getDay();
        if (dayOfWeek === 0 || dayOfWeek === 6) {
          fromDate.setDate(fromDate.getDate() + (dayOfWeek === 0 ? 1 : 2));
        }

        const toDate = new Date(fromDate);
        toDate.setDate(toDate.getDate() + randomBetween(1, 4));

        const status = leaveStatuses[Math.floor(Math.random() * leaveStatuses.length)];
        const baseData = {
          employeeId: user._id,
          type: leaveTypes[Math.floor(Math.random() * leaveTypes.length)],
          fromDate: fromDate,
          toDate: toDate,
          reason: leaveReasons[Math.floor(Math.random() * leaveReasons.length)],
          status
        };

        if (status === 'approved') {
          baseData.approvedBy = admin._id;
          const approvalDate = new Date(fromDate);
          approvalDate.setDate(approvalDate.getDate() - randomBetween(1, 5));
          baseData.approvedAt = approvalDate;
        }
        if (status === 'rejected') {
          baseData.rejectedBy = admin._id;
          const rejectionDate = new Date(fromDate);
          rejectionDate.setDate(rejectionDate.getDate() - randomBetween(1, 3));
          baseData.rejectedAt = rejectionDate;
          baseData.rejectionReason = ['Insufficient leave balance', 'Project deadline conflict', 'Policy limitation', 'Already approved for same period'][Math.floor(Math.random() * 4)];
        }

        await Leave.create(baseData);
      }

      const pendingLeave = {
        employeeId: user._id,
        type: leaveTypes[randomBetween(0, 3)],
        fromDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() + randomBetween(3, 10)),
        toDate: null,
        reason: leaveReasons[randomBetween(0, leaveReasons.length - 1)],
        status: 'pending'
      };
      pendingLeave.toDate = new Date(pendingLeave.fromDate);
      pendingLeave.toDate.setDate(pendingLeave.toDate.getDate() + randomBetween(1, 3));
      
      await Leave.create(pendingLeave);
    }
    console.log('Created leave records (including pending)');

    for (const h of holidays) {
      await Holiday.create({
        title: h.title,
        date: new Date(h.date)
      });
    }
    console.log('Created holiday records');

    const payrollMonths = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
      payrollMonths.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
    }

    for (const user of employeeUsers) {
      const empData = employeeDataMap[user._id.toString()];
      const doj = new Date(empData.doj);
      
      for (const month of payrollMonths) {
        const [year, monthNum] = month.split('-').map(Number);
        const monthStart = new Date(year, monthNum - 1, 1);
        
        if (monthStart < doj) continue;
        
        const base = empData.base;
        const hasPerformanceBonus = Math.random() > 0.4;
        const bonus = hasPerformanceBonus ? randomBetween(5000, 15000) : 0;
        const tax = Math.floor(base * 0.15);
        const deductions = randomBetween(500, 2000);
        const netPay = base + bonus - tax - deductions;

        await Payroll.create({
          employeeId: user._id,
          month: month,
          base: base,
          bonus: bonus,
          tax: tax,
          deductions: deductions,
          netPay: netPay,
          status: 'paid'
        });
      }
    }
    console.log('Created 6 months of payroll records');

    for (const p of projects) {
      await Project.create(p);
    }
    console.log('Created project records');

    console.log('\n===========================================');
    console.log('    Seed completed successfully!');
    console.log('===========================================\n');
    console.log('Login credentials:');
    console.log('Admin: admin@hrcloud.com / admin123');
    console.log('Employees: employee1@hrcloud.com - employee8@hrcloud.com / password123');
    console.log('\nData includes:');
    console.log('- 9 employees + 1 admin');
    console.log('- 6 months of attendance data');
    console.log('- Timesheets for each employee');
    console.log('- Leave requests (approved, rejected, pending)');
    console.log('- 6 months of payroll records');
    console.log('- Company holidays');
    console.log('- Project catalog');

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seed();
