const express = require('express');
const { Project, User } = require('../models');
const auth = require('../middleware/auth');

const router = express.Router();

// Get progress updates
router.get('/progress', auth, async (req, res) => {
  try {
    const { projectId } = req.query;
    let whereClause = {};

    if (projectId) {
      // Check if user has access to this project
      const project = await Project.findByPk(projectId, {
        include: ['developers']
      });

      if (!project) {
        return res.status(404).json({ message: 'Project not found' });
      }

      const hasAccess = req.user.role === 'stakeholder' 
        ? project.stakeholderId === req.user.userId
        : project.developers.some(dev => dev.id === req.user.userId);

      if (!hasAccess) {
        return res.status(403).json({ message: 'Access denied' });
      }

      whereClause.projectId = projectId;
    } else {
      // Get all progress updates for projects the user has access to
      const projects = await Project.findAll({
        include: [
          {
            model: User,
            as: 'developers',
            where: req.user.role === 'developer' ? { id: req.user.userId } : undefined,
            attributes: ['id'],
            through: { attributes: [] }
          }
        ],
        where: req.user.role === 'stakeholder' ? { stakeholderId: req.user.userId } : undefined
      });

      const projectIds = projects.map(p => p.id);
      whereClause.projectId = projectIds;
    }

    const ProgressUpdate = require('../models').ProgressUpdate;
    const progressUpdates = await ProgressUpdate.findAll({
      where: whereClause,
      include: [
        {
          model: Project,
          as: 'project',
          attributes: ['id', 'name']
        }
      ],
      order: [['timestamp', 'DESC']],
      limit: 50
    });

    res.json(progressUpdates);
  } catch (error) {
    console.error('Get progress updates error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;