const Payroll = require('../models/Payroll');
const EmployeeProfile = require('../models/EmployeeProfile');
const AuditLog = require('../models/AuditLog');

const computeNet = ({ base, bonus = 0, tax = 0, deductions = 0 }) => {
  const net = Number(base || 0) + Number(bonus || 0) - Number(tax || 0) - Number(deductions || 0);
  return Math.round(net * 100) / 100;
};

const resolveBaseForEmployee = async (employeeId) => {
  const latest = await Payroll.findOne({ employeeId }).sort({ createdAt: -1 });
  if (latest?.base) return Number(latest.base);
  return 50000;
};

exports.getMyPayroll = async (req, res) => {
  try {
    const employeeId = req.user.id;
    const items = await Payroll.find({ employeeId }).sort({ createdAt: -1 });
    return res.json(items);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch payroll', error: error.message });
  }
};

exports.getAllPayroll = async (_req, res) => {
  try {
    const items = await Payroll.find()
      .populate('employeeId', 'name email')
      .sort({ createdAt: -1 });
    return res.json(items);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch payroll', error: error.message });
  }
};

exports.getPayrollByEmployee = async (req, res) => {
  try {
    const { employeeId } = req.params;
    const items = await Payroll.find({ employeeId }).sort({ createdAt: -1 });
    return res.json(items);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch payroll', error: error.message });
  }
};

exports.generatePayroll = async (req, res) => {
  try {
    const { employeeId, employeeIds, month, base, bonus, tax, deductions, status } = req.body;

    if (!month) {
      return res.status(400).json({ message: 'month is required' });
    }

    if (employeeId) {
      if (base === undefined) {
        return res.status(400).json({ message: 'employeeId, month, and base are required' });
      }

      const payroll = await Payroll.create({
        employeeId,
        month,
        base,
        bonus: bonus || 0,
        tax: tax || 0,
        deductions: deductions || 0,
        netPay: computeNet({ base, bonus, tax, deductions }),
        status: status || 'paid'
      });

      await AuditLog.create({
        actorId: req.user.id,
        actorRole: req.user.role,
        action: 'payroll.generate',
        targetType: 'Payroll',
        targetId: payroll._id,
        meta: { month, employeeId }
      });

      return res.status(201).json({ generatedCount: 1, payrolls: [payroll] });
    }

    const profiles = await EmployeeProfile.find(
      employeeIds?.length ? { userId: { $in: employeeIds } } : { role: 'employee' }
    );

    if (!profiles.length) {
      return res.status(404).json({ message: 'No employees found for payroll generation' });
    }

    const payrolls = [];
    for (const profile of profiles) {
      const resolvedBase = base !== undefined ? Number(base) : await resolveBaseForEmployee(profile.userId);
      const resolvedBonus = bonus !== undefined ? Number(bonus) : 0;
      const resolvedTax = tax !== undefined ? Number(tax) : Math.round(resolvedBase * 0.12);
      const resolvedDeductions = deductions !== undefined ? Number(deductions) : 0;

      const payroll = await Payroll.create({
        employeeId: profile.userId,
        month,
        base: resolvedBase,
        bonus: resolvedBonus,
        tax: resolvedTax,
        deductions: resolvedDeductions,
        netPay: computeNet({ base: resolvedBase, bonus: resolvedBonus, tax: resolvedTax, deductions: resolvedDeductions }),
        status: status || 'paid'
      });
      payrolls.push(payroll);
    }

    await AuditLog.create({
      actorId: req.user.id,
      actorRole: req.user.role,
      action: 'payroll.generate.batch',
      targetType: 'Payroll',
      meta: { month, count: payrolls.length }
    });

    return res.status(201).json({ generatedCount: payrolls.length, payrolls });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to generate payroll', error: error.message });
  }
};
