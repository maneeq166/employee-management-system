const Attendance = require('../models/Attendance');
const Holiday = require('../models/Holiday');

const monthNames = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December'
];

const startOfDay = (date) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
};

const endOfDay = (date) => {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
};

const dateKey = (date) => {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const countWorkingDays = (start, end, holidayKeys) => {
  let count = 0;
  const cursor = new Date(start);
  while (cursor <= end) {
    const day = cursor.getDay();
    const isWeekend = day === 0 || day === 6;
    const isHoliday = holidayKeys.has(dateKey(cursor));
    if (!isWeekend && !isHoliday) {
      count += 1;
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  return count;
};

const computeStatusFromHours = (hours) => {
  if (hours >= 8) return 'present';
  if (hours >= 4) return 'halfDay';
  return 'absent';
};

const resolveStatus = (record) => {
  if (record.status) return record.status;
  if (!record.checkIn) return 'absent';
  const hours = record.totalHours || 0;
  return computeStatusFromHours(hours);
};

const getMonthRange = (year, monthIndex) => {
  const start = startOfDay(new Date(year, monthIndex, 1));
  const end = endOfDay(new Date(year, monthIndex + 1, 0));
  return { start, end };
};

const getAttendanceSummary = async (employeeId) => {
  const now = new Date();
  const todayStart = startOfDay(now);
  const todayEnd = endOfDay(now);

  const months = [];
  for (let i = 2; i >= 0; i -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const { start, end } = getMonthRange(date.getFullYear(), date.getMonth());
    months.push({
      key: `${date.getFullYear()}-${date.getMonth()}`,
      label: monthNames[date.getMonth()],
      start,
      end
    });
  }

  const earliestStart = months[0].start;
  const latestEnd = months[months.length - 1].end;

  const [attendanceDocs, holidays] = await Promise.all([
    Attendance.find({ employeeId, date: { $gte: earliestStart, $lte: latestEnd } }),
    Holiday.find({ date: { $gte: earliestStart, $lte: latestEnd } })
  ]);

  const holidayKeys = new Set(holidays.map((holiday) => dateKey(holiday.date)));

  const monthBuckets = new Map();
  months.forEach((month) => {
    const rangeEnd = month.end > todayStart ? todayStart : month.end;
    const workingDays = countWorkingDays(month.start, rangeEnd, holidayKeys);
    monthBuckets.set(month.key, {
      month: month.label,
      workingDays,
      present: 0,
      halfDay: 0,
      leave: 0,
      absent: 0
    });
  });

  attendanceDocs.forEach((record) => {
    const recordDate = new Date(record.date);
    const key = `${recordDate.getFullYear()}-${recordDate.getMonth()}`;
    const bucket = monthBuckets.get(key);
    if (!bucket) return;
    const status = resolveStatus(record);
    if (status === 'present') bucket.present += 1;
    if (status === 'halfDay') bucket.halfDay += 1;
    if (status === 'leave') bucket.leave += 1;
  });

  const monthlyStats = months.map((month) => {
    const bucket = monthBuckets.get(month.key);
    const attended = bucket.present + bucket.halfDay + bucket.leave;
    const absent = Math.max(0, bucket.workingDays - attended);
    const attendanceDays = bucket.present + bucket.halfDay;
    const attendanceRate = bucket.workingDays ? Math.round((attendanceDays / bucket.workingDays) * 100) : 0;
    return {
      month: bucket.month,
      present: bucket.present,
      halfDay: bucket.halfDay,
      leave: bucket.leave,
      absent,
      attendanceRate
    };
  });

  const monthBreakdown = monthlyStats.reduce((acc, item) => {
    acc[item.month] = item.present + item.halfDay;
    return acc;
  }, {});

  const last30Start = startOfDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 29));

  // Compute working days, presence, leave, and absence over the last 30 calendar days
  const last30WorkingDays = countWorkingDays(last30Start, todayEnd, holidayKeys);

  let last30PresentDays = 0;
  let last30LeaveDays = 0;

  attendanceDocs.forEach((record) => {
    const date = new Date(record.date);
    if (date < last30Start || date > todayEnd) return;
    const status = resolveStatus(record);
    if (status === 'present' || status === 'halfDay') {
      last30PresentDays += 1;
    } else if (status === 'leave') {
      last30LeaveDays += 1;
    }
  });

  const last30AbsentDays = Math.max(0, last30WorkingDays - last30PresentDays - last30LeaveDays);
  const last30AttendanceRate = last30WorkingDays
    ? Math.round((last30PresentDays / last30WorkingDays) * 100)
    : 0;

  const currentMonthKey = `${now.getFullYear()}-${now.getMonth()}`;
  const currentMonthBucket = monthBuckets.get(currentMonthKey) || { workingDays: 0, present: 0, halfDay: 0 };
  const currentMonth = currentMonthBucket.present + currentMonthBucket.halfDay;
  const attendanceRate = currentMonthBucket.workingDays
    ? Math.round((currentMonth / currentMonthBucket.workingDays) * 100)
    : 0;

  return {
    last30CalendarDays: 30,
    workingDays: last30WorkingDays,
    presentDays: last30PresentDays,
    leaveDays: last30LeaveDays,
    absentDays: last30AbsentDays,
    attendanceRate: last30AttendanceRate,
    // Backwards-compatible primitive count of attended days in the last 30 days
    last30Days: last30PresentDays,
    currentMonth,
    currentMonthWorkingDays: currentMonthBucket.workingDays,
    monthBreakdown,
    monthlyStats
  };
};

module.exports = {
  getAttendanceSummary
};
