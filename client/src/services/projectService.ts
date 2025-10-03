import axios from 'axios';
import { Project, Requirement, ProgressUpdate, GitHubRepo } from '../types';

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

export const projectService = {
  // Projects
  async getProjects(): Promise<Project[]> {
    const response = await api.get('/projects');
    return response.data;
  },

  async getProject(id: string): Promise<Project> {
    const response = await api.get(`/projects/${id}`);
    return response.data;
  },

  async createProject(data: { name: string; description: string }): Promise<Project> {
    const response = await api.post('/projects', data);
    return response.data;
  },

  async updateProject(id: string, data: Partial<Project>): Promise<Project> {
    const response = await api.put(`/projects/${id}`, data);
    return response.data;
  },

  async deleteProject(id: string): Promise<void> {
    await api.delete(`/projects/${id}`);
  },

  // Requirements
  async getRequirements(projectId?: string): Promise<Requirement[]> {
    const url = projectId ? `/requirements?projectId=${projectId}` : '/requirements';
    const response = await api.get(url);
    return response.data;
  },

  async createRequirement(data: { projectId: string; originalText: string }): Promise<Requirement> {
    const response = await api.post('/requirements', data);
    return response.data;
  },

  async updateRequirement(id: string, data: Partial<Requirement>): Promise<Requirement> {
    const response = await api.put(`/requirements/${id}`, data);
    return response.data;
  },

  // Progress Updates
  async getProgressUpdates(projectId?: string): Promise<ProgressUpdate[]> {
    const url = projectId ? `/progress?projectId=${projectId}` : '/progress';
    const response = await api.get(url);
    return response.data;
  },

  // GitHub Integration
  async connectGitHubRepo(projectId: string, repoUrl: string): Promise<void> {
    await api.post(`/github/connect`, { projectId, repoUrl });
  },

  async getGitHubRepos(): Promise<GitHubRepo[]> {
    const response = await api.get('/github/repos');
    return response.data;
  },

  async getCommits(projectId: string): Promise<any[]> {
    const response = await api.get(`/github/commits/${projectId}`);
    return response.data;
  },
};