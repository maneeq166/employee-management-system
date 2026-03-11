const mongoose = require('mongoose');

const PayrollSchema = new mongoose.Schema(
  {
    employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    month: { type: String, required: true },
    base: { type: Number, required: true },
    bonus: { type: Number, default: 0 },
    tax: { type: Number, default: 0 },
    deductions: { type: Number, default: 0 },
    netPay: { type: Number, required: true },
    status: { type: String, default: 'paid' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Payroll', PayrollSchema);
