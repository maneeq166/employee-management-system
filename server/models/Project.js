const mongoose = require('mongoose');

const ProjectSchema = new mongoose.Schema(
  {
    projectName: { type: String, required: true },
    moduleName: { type: String, required: true },
    phase: { type: String, required: true },
    comment: { type: String, default: '' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Project', ProjectSchema);
