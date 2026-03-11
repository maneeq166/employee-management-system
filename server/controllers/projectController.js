const Project = require('../models/Project');

exports.createProject = async (req, res) => {
  try {
    const { projectName, moduleName, phase, comment } = req.body;

    if (!projectName || !moduleName || !phase) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const project = await Project.create({
      projectName,
      moduleName,
      phase,
      comment: comment || ''
    });

    return res.status(201).json(project);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to create project', error: error.message });
  }
};

exports.getProjects = async (_req, res) => {
  try {
    const items = await Project.find().sort({ createdAt: -1 });
    return res.json(items);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch projects', error: error.message });
  }
};
