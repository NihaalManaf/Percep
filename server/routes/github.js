const express = require('express');
const { body, validationResult } = require('express-validator');
const { Project, Commit, ProgressUpdate, GitHubConnection, GitHubWebhook } = require('../models');
const auth = require('../middleware/auth');
const aiService = require('../services/aiService');
const githubOAuthService = require('../services/githubOAuthService');

const router = express.Router();

// Initiate GitHub OAuth flow
router.get('/auth', auth, async (req, res) => {
  try {
    // Generate state parameter for security
    const state = require('crypto').randomBytes(32).toString('hex');
    
    // Store state in session or database for verification
    // For now, we'll include it in the redirect URL
    
    const authURL = githubOAuthService.getAuthURL(state);
    
    res.json({ 
      authURL,
      state 
    });
  } catch (error) {
    console.error('GitHub auth initiation error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// GitHub OAuth callback
router.post('/callback', [
  auth,
  body('code').notEmpty(),
  body('state').notEmpty()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { code, state } = req.body;

    // Exchange code for access token
    const accessToken = await githubOAuthService.getAccessToken(code);
    
    // Get user's GitHub profile
    const githubProfile = await githubOAuthService.getUserProfile(accessToken);
    
    // Store or update GitHub connection
    const [connection, created] = await GitHubConnection.findOrCreate({
      where: { userId: req.user.userId },
      defaults: {
        userId: req.user.userId,
        githubUserId: githubProfile.id.toString(),
        githubUsername: githubProfile.login,
        accessToken: accessToken,
        scope: 'repo,admin:repo_hook'
      }
    });

    if (!created) {
      // Update existing connection
      await connection.update({
        githubUserId: githubProfile.id.toString(),
        githubUsername: githubProfile.login,
        accessToken: accessToken,
        scope: 'repo,admin:repo_hook'
      });
    }

    // Get user's repositories
    const repositories = await githubOAuthService.getUserRepositories(accessToken);

    res.json({
      message: 'GitHub connected successfully',
      user: {
        id: githubProfile.id,
        username: githubProfile.login,
        name: githubProfile.name,
        avatar: githubProfile.avatar_url
      },
      repositories: repositories
    });
  } catch (error) {
    console.error('GitHub OAuth callback error:', error);
    res.status(500).json({ message: 'OAuth callback failed' });
  }
});

// Get user's GitHub repositories
router.get('/repos', auth, async (req, res) => {
  try {
    const connection = await GitHubConnection.findOne({
      where: { userId: req.user.userId }
    });

    if (!connection) {
      return res.status(404).json({ message: 'GitHub not connected' });
    }

    const repositories = await githubOAuthService.getUserRepositories(connection.accessToken);
    res.json(repositories);
  } catch (error) {
    console.error('Get GitHub repos error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Connect repository to project with automatic webhook setup
router.post('/connect', [
  auth,
  body('projectId').isUUID(),
  body('repositoryOwner').notEmpty(),
  body('repositoryName').notEmpty()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { projectId, repositoryOwner, repositoryName } = req.body;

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

    // Get user's GitHub connection
    const connection = await GitHubConnection.findOne({
      where: { userId: req.user.userId }
    });

    if (!connection) {
      return res.status(400).json({ message: 'GitHub not connected. Please connect your GitHub account first.' });
    }

    // Check if webhook already exists for this project
    const existingWebhook = await GitHubWebhook.findOne({
      where: { 
        projectId: projectId,
        repositoryOwner: repositoryOwner,
        repositoryName: repositoryName
      }
    });

    if (existingWebhook) {
      return res.status(400).json({ message: 'Repository already connected to this project' });
    }

    // Create webhook URL
    const webhookUrl = `${process.env.API_BASE_URL || 'http://localhost:5000'}/api/github/webhook`;

    // Create webhook on GitHub
    const webhook = await githubOAuthService.createWebhook(
      connection.accessToken,
      repositoryOwner,
      repositoryName,
      webhookUrl,
      projectId
    );

    // Store webhook in database
    const dbWebhook = await GitHubWebhook.create({
      projectId: projectId,
      githubConnectionId: connection.id,
      repositoryOwner: repositoryOwner,
      repositoryName: repositoryName,
      githubHookId: webhook.id.toString(),
      webhookUrl: webhookUrl,
      events: webhook.events,
      active: webhook.active
    });

    // Update project with GitHub repository info
    await project.update({ 
      githubRepo: `https://github.com/${repositoryOwner}/${repositoryName}` 
    });

    res.json({
      message: 'Repository connected successfully',
      webhook: {
        id: dbWebhook.id,
        repository: `${repositoryOwner}/${repositoryName}`,
        events: webhook.events,
        active: webhook.active
      }
    });
  } catch (error) {
    console.error('Connect GitHub repo error:', error);
    res.status(500).json({ message: 'Failed to connect repository' });
  }
});

// Get commits for a project
router.get('/commits/:projectId', auth, async (req, res) => {
  try {
    const { projectId } = req.params;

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

    const commits = await Commit.findAll({
      where: { projectId },
      order: [['timestamp', 'DESC']],
      limit: 50
    });

    res.json(commits);
  } catch (error) {
    console.error('Get commits error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// GitHub webhook endpoint
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  try {
    const signature = req.headers['x-hub-signature-256'];
    const payload = req.body;

    // Verify webhook signature
    if (!githubOAuthService.verifyWebhookSignature(payload, signature)) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const eventType = req.headers['x-github-event'];
    const payloadData = JSON.parse(payload);

    if (eventType === 'push') {
      await handlePushEvent(payloadData);
    }

    res.json({ message: 'Webhook received' });
  } catch (error) {
    console.error('GitHub webhook error:', error);
    res.status(500).json({ message: 'Webhook processing failed' });
  }
});

// Handle GitHub push events
async function handlePushEvent(payload) {
  try {
    const { repository, commits } = payload;
    const repoFullName = repository.full_name;
    const [owner, repo] = repoFullName.split('/');

    // Find webhook for this repository
    const webhook = await GitHubWebhook.findOne({
      where: {
        repositoryOwner: owner,
        repositoryName: repo
      },
      include: ['project']
    });

    if (!webhook) {
      console.log('No webhook found for repository:', repoFullName);
      return;
    }

    // Process each commit
    for (const commitData of commits) {
      // Check if commit already exists
      const existingCommit = await Commit.findOne({
        where: { githubCommitId: commitData.id }
      });

      if (existingCommit) {
        continue; // Skip if already processed
      }

      // Process commit message with AI
      const processedMessage = await aiService.processCommitMessage(commitData.message);

      // Create commit record
      const commit = await Commit.create({
        projectId: webhook.projectId,
        githubCommitId: commitData.id,
        message: commitData.message,
        processedMessage,
        author: commitData.author.name,
        timestamp: commitData.timestamp,
        filesChanged: commitData.modified.length + commitData.added.length + commitData.removed.length,
        additions: commitData.additions,
        deletions: commitData.deletions
      });

      // Create progress update
      await ProgressUpdate.create({
        projectId: webhook.projectId,
        commitId: commit.id,
        summary: processedMessage,
        status: 'completed',
        timestamp: commitData.timestamp
      });
    }

    console.log(`📝 Processed ${commits.length} commits for project: ${webhook.project.name}`);
  } catch (error) {
    console.error('Handle push event error:', error);
  }
}

module.exports = router;