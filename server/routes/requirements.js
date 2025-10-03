const express = require('express');
const { body, validationResult } = require('express-validator');
const { Requirement, Project } = require('../models');
const auth = require('../middleware/auth');
const aiService = require('../services/aiService');

const router = express.Router();

// Get requirements
router.get('/', auth, async (req, res) => {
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
      // Get all requirements for projects the user has access to
      const projects = await Project.findAll({
        include: [
          {
            model: require('../models').User,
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

    const requirements = await Requirement.findAll({
      where: whereClause,
      include: [
        {
          model: Project,
          as: 'project',
          attributes: ['id', 'name']
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json(requirements);
  } catch (error) {
    console.error('Get requirements error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create a new requirement
router.post('/', [
  auth,
  body('projectId').isUUID(),
  body('originalText').trim().isLength({ min: 1 })
], async (req, res) => {
  try {
    if (req.user.role !== 'stakeholder') {
      return res.status(403).json({ message: 'Only stakeholders can create requirements' });
    }

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { projectId, originalText } = req.body;

    // Check if user owns this project
    const project = await Project.findByPk(projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (project.stakeholderId !== req.user.userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Process the requirement with AI
    const processedText = await aiService.processRequirement(originalText);

    const requirement = await Requirement.create({
      projectId,
      originalText,
      processedText
    });

    res.status(201).json(requirement);
  } catch (error) {
    console.error('Create requirement error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update a requirement
router.put('/:id', [
  auth,
  body('originalText').optional().trim().isLength({ min: 1 }),
  body('processedText').optional().trim().isLength({ min: 1 }),
  body('status').optional().isIn(['pending', 'in_progress', 'completed', 'rejected']),
  body('priority').optional().isIn(['low', 'medium', 'high', 'critical'])
], async (req, res) => {
  try {
    const requirement = await Requirement.findByPk(req.params.id, {
      include: [
        {
          model: Project,
          as: 'project'
        }
      ]
    });

    if (!requirement) {
      return res.status(404).json({ message: 'Requirement not found' });
    }

    // Check if user has access to this requirement
    const hasAccess = req.user.role === 'stakeholder' 
      ? requirement.project.stakeholderId === req.user.userId
      : requirement.project.developers.some(dev => dev.id === req.user.userId);

    if (!hasAccess) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { originalText, processedText, status, priority } = req.body;
    const updateData = {};

    if (originalText !== undefined) {
      updateData.originalText = originalText;
      // Re-process if original text changed
      if (originalText !== requirement.originalText) {
        updateData.processedText = await aiService.processRequirement(originalText);
      }
    }

    if (processedText !== undefined && req.user.role === 'stakeholder') {
      updateData.processedText = processedText;
    }

    if (status !== undefined) updateData.status = status;
    if (priority !== undefined && req.user.role === 'stakeholder') updateData.priority = priority;

    await requirement.update(updateData);

    res.json(requirement);
  } catch (error) {
    console.error('Update requirement error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete a requirement (stakeholders only)
router.delete('/:id', auth, async (req, res) => {
  try {
    if (req.user.role !== 'stakeholder') {
      return res.status(403).json({ message: 'Only stakeholders can delete requirements' });
    }

    const requirement = await Requirement.findByPk(req.params.id, {
      include: [
        {
          model: Project,
          as: 'project'
        }
      ]
    });

    if (!requirement) {
      return res.status(404).json({ message: 'Requirement not found' });
    }

    if (requirement.project.stakeholderId !== req.user.userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    await requirement.destroy();

    res.json({ message: 'Requirement deleted successfully' });
  } catch (error) {
    console.error('Delete requirement error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;