const axios = require('axios');
const crypto = require('crypto');

class GitHubOAuthService {
  constructor() {
    this.clientId = process.env.GITHUB_CLIENT_ID;
    this.clientSecret = process.env.GITHUB_CLIENT_SECRET;
    this.webhookSecret = process.env.GITHUB_WEBHOOK_SECRET || crypto.randomBytes(32).toString('hex');
    this.baseURL = process.env.CLIENT_URL || 'http://localhost:3000';
  }

  // Generate GitHub OAuth URL
  getAuthURL(state) {
    const params = new URLSearchParams({
      client_id: this.clientId,
      redirect_uri: `${this.baseURL}/github/callback`,
      scope: 'repo,admin:repo_hook', // Access to repos and webhook management
      state: state,
      allow_signup: 'true'
    });

    return `https://github.com/login/oauth/authorize?${params.toString()}`;
  }

  // Exchange code for access token
  async getAccessToken(code) {
    try {
      const response = await axios.post('https://github.com/login/oauth/access_token', {
        client_id: this.clientId,
        client_secret: this.clientSecret,
        code: code
      }, {
        headers: {
          'Accept': 'application/json'
        }
      });

      return response.data.access_token;
    } catch (error) {
      console.error('GitHub OAuth token exchange error:', error);
      throw new Error('Failed to exchange code for access token');
    }
  }

  // Get user's GitHub profile
  async getUserProfile(accessToken) {
    try {
      const response = await axios.get('https://api.github.com/user', {
        headers: {
          'Authorization': `token ${accessToken}`,
          'Accept': 'application/vnd.github.v3+json'
        }
      });

      return response.data;
    } catch (error) {
      console.error('GitHub user profile error:', error);
      throw new Error('Failed to get user profile');
    }
  }

  // Get user's repositories
  async getUserRepositories(accessToken) {
    try {
      const response = await axios.get('https://api.github.com/user/repos', {
        headers: {
          'Authorization': `token ${accessToken}`,
          'Accept': 'application/vnd.github.v3+json'
        },
        params: {
          sort: 'updated',
          per_page: 100
        }
      });

      return response.data.map(repo => ({
        id: repo.id,
        name: repo.name,
        fullName: repo.full_name,
        description: repo.description,
        url: repo.html_url,
        private: repo.private,
        language: repo.language,
        stars: repo.stargazers_count,
        forks: repo.forks_count,
        defaultBranch: repo.default_branch
      }));
    } catch (error) {
      console.error('GitHub repositories error:', error);
      throw new Error('Failed to get repositories');
    }
  }

  // Create webhook for a repository
  async createWebhook(accessToken, owner, repo, webhookUrl, projectId) {
    try {
      const response = await axios.post(
        `https://api.github.com/repos/${owner}/${repo}/hooks`,
        {
          name: 'web',
          active: true,
          events: ['push'],
          config: {
            url: webhookUrl,
            content_type: 'json',
            secret: this.webhookSecret,
            insecure_ssl: process.env.NODE_ENV === 'development' ? '1' : '0'
          }
        },
        {
          headers: {
            'Authorization': `token ${accessToken}`,
            'Accept': 'application/vnd.github.v3+json'
          }
        }
      );

      return {
        id: response.data.id,
        url: response.data.config.url,
        events: response.data.events,
        active: response.data.active
      };
    } catch (error) {
      console.error('GitHub webhook creation error:', error);
      throw new Error(`Failed to create webhook for ${owner}/${repo}`);
    }
  }

  // Get existing webhooks for a repository
  async getWebhooks(accessToken, owner, repo) {
    try {
      const response = await axios.get(
        `https://api.github.com/repos/${owner}/${repo}/hooks`,
        {
          headers: {
            'Authorization': `token ${accessToken}`,
            'Accept': 'application/vnd.github.v3+json'
          }
        }
      );

      return response.data;
    } catch (error) {
      console.error('GitHub webhooks fetch error:', error);
      throw new Error(`Failed to get webhooks for ${owner}/${repo}`);
    }
  }

  // Delete webhook
  async deleteWebhook(accessToken, owner, repo, hookId) {
    try {
      await axios.delete(
        `https://api.github.com/repos/${owner}/${repo}/hooks/${hookId}`,
        {
          headers: {
            'Authorization': `token ${accessToken}`,
            'Accept': 'application/vnd.github.v3+json'
          }
        }
      );

      return true;
    } catch (error) {
      console.error('GitHub webhook deletion error:', error);
      throw new Error(`Failed to delete webhook ${hookId}`);
    }
  }

  // Verify webhook signature
  verifyWebhookSignature(payload, signature) {
    if (!signature) return false;
    
    const expectedSignature = 'sha256=' + crypto
      .createHmac('sha256', this.webhookSecret)
      .update(payload)
      .digest('hex');
    
    return crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(expectedSignature)
    );
  }

  // Get commits for a repository
  async getCommits(accessToken, owner, repo, since = null) {
    try {
      const params = {
        per_page: 50
      };
      
      if (since) {
        params.since = since;
      }

      const response = await axios.get(
        `https://api.github.com/repos/${owner}/${repo}/commits`,
        {
          headers: {
            'Authorization': `token ${accessToken}`,
            'Accept': 'application/vnd.github.v3+json'
          },
          params
        }
      );

      return response.data;
    } catch (error) {
      console.error('GitHub commits fetch error:', error);
      throw new Error(`Failed to get commits for ${owner}/${repo}`);
    }
  }
}

module.exports = new GitHubOAuthService();