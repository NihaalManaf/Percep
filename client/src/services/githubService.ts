import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const githubService = {
  // Initiate GitHub OAuth flow
  async initiateAuth() {
    const response = await api.get('/github/auth');
    return response.data;
  },

  // Handle OAuth callback
  async handleCallback(code: string, state: string) {
    const response = await api.post('/github/callback', { code, state });
    return response.data;
  },

  // Get user's repositories
  async getRepositories() {
    const response = await api.get('/github/repos');
    return response.data;
  },

  // Connect repository to project
  async connectRepository(projectId: string, repositoryOwner: string, repositoryName: string) {
    const response = await api.post('/github/connect', {
      projectId,
      repositoryOwner,
      repositoryName
    });
    return response.data;
  },

  // Get commits for a project
  async getCommits(projectId: string) {
    const response = await api.get(`/github/commits/${projectId}`);
    return response.data;
  },
};