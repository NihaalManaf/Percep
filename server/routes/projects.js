const express = require('express');
const { body, validationResult } = require('express-validator');
const { Project, User, Requirement, Commit, ProgressUpdate } = require('../models');
const auth = require('../middleware/auth');

const router = express.Router();

// Get all projects for the authenticated user
router.get('/', auth, async (req, res) => {
  try {
    let projects;
    
    if (req.user.role === 'stakeholder') {
      // Stakeholders see their own projects
      projects = await Project.findAll({
        where: { stakeholderId: req.user.userId },
        include: [
          {
            model: User,
            as: 'developers',
            attributes: ['id', 'name', 'email'],
            through: { attributes: [] }
          }
        ],
        order: [['createdAt', 'DESC']]
      });
    } else {
      // Developers see projects they're assigned to
      projects = await Project.findAll({
        include: [
          {
            model: User,
            as: 'developers',
            where: { id: req.user.userId },
            attributes: ['id', 'name', 'email'],
            through: { attributes: [] }
          },
          {
            model: User,
            as: 'stakeholder',
            attributes: ['id', 'name', 'email']
          }
        ],
        order: [['createdAt', 'DESC']]
      });
    }

    res.json(projects);
  } catch (error) {
    console.error('Get projects error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get a specific project
router.get('/:id', auth, async (req, res) => {
  try {
    const project = await Project.findByPk(req.params.id, {
      include: [
        {
          model: User,
          as: 'stakeholder',
          attributes: ['id', 'name', 'email']
        },
        {
          model: User,
          as: 'developers',
          attributes: ['id', 'name', 'email'],
          through: { attributes: [] }
        },
        {
          model: Requirement,
          as: 'requirements',
          order: [['createdAt', 'DESC']]
        }
      ]
    });

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Check if user has access to this project
    const hasAccess = req.user.role === 'stakeholder' 
      ? project.stakeholderId === req.user.userId
      : project.developers.some(dev => dev.id === req.user.userId);

    if (!hasAccess) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(project);
  } catch (error) {
    console.error('Get project error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create a new project (stakeholders only)
router.post('/', [
  auth,
  body('name').trim().isLength({ min: 1 }),
  body('description').optional().trim()
], async (req, res) => {
  try {
    if (req.user.role !== 'stakeholder') {
      return res.status(403).json({ message: 'Only stakeholders can create projects' });
    }

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, description } = req.body;

    const project = await Project.create({
      name,
      description,
      stakeholderId: req.user.userId
    });

    res.status(201).json(project);
  } catch (error) {
    console.error('Create project error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update a project
router.put('/:id', [
  auth,
  body('name').optional().trim().isLength({ min: 1 }),
  body('description').optional().trim(),
  body('status').optional().isIn(['active', 'completed', 'paused'])
], async (req, res) => {
  try {
    const project = await Project.findByPk(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Check if user has access to update this project
    const hasAccess = req.user.role === 'stakeholder' 
      ? project.stakeholderId === req.user.userId
      : project.developers.some(dev => dev.id === req.user.userId);

    if (!hasAccess) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, description, status } = req.body;
    const updateData = {};

    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (status !== undefined) updateData.status = status;

    await project.update(updateData);

    res.json(project);
  } catch (error) {
    console.error('Update project error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete a project (stakeholders only)
router.delete('/:id', auth, async (req, res) => {
  try {
    if (req.user.role !== 'stakeholder') {
      return res.status(403).json({ message: 'Only stakeholders can delete projects' });
    }

    const project = await Project.findByPk(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (project.stakeholderId !== req.user.userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    await project.destroy();

    res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    console.error('Delete project error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;