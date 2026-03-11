const mongoose = require('mongoose');

const EmployeeProfileSchema = new mongoose.Schema(
  {
    employeeId: { type: String, unique: true, sparse: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    role: { type: String, enum: ['admin', 'employee'], default: 'employee' },
    department: { type: String, default: '' },
    dateOfBirth: { type: Date },
    dateOfJoining: { type: Date }
  },
  { timestamps: true }
);

module.exports = mongoose.model('EmployeeProfile', EmployeeProfileSchema);
