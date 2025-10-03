export interface User {
  id: string;
  email: string;
  name: string;
  role: 'stakeholder' | 'developer';
  createdAt: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  stakeholderId: string;
  developers: string[];
  githubRepo?: string;
  status: 'active' | 'completed' | 'paused';
  createdAt: string;
  updatedAt: string;
}

export interface Requirement {
  id: string;
  projectId: string;
  originalText: string;
  processedText: string;
  status: 'pending' | 'in_progress' | 'completed' | 'rejected';
  priority: 'low' | 'medium' | 'high' | 'critical';
  createdAt: string;
  updatedAt: string;
}

export interface Commit {
  id: string;
  projectId: string;
  githubCommitId: string;
  message: string;
  processedMessage: string;
  author: string;
  timestamp: string;
  filesChanged: number;
  additions: number;
  deletions: number;
}

export interface ProgressUpdate {
  id: string;
  projectId: string;
  requirementId?: string;
  commitId?: string;
  summary: string;
  status: 'completed' | 'in_progress' | 'blocked';
  timestamp: string;
}

export interface GitHubRepo {
  id: number;
  name: string;
  fullName: string;
  description: string;
  url: string;
  private: boolean;
  language: string;
  stars: number;
  forks: number;
}