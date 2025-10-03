import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Button,
  Grid,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import {
  Code as CodeIcon,
  GitHub as GitHubIcon,
  Assessment as AssessmentIcon,
  CheckCircle as CheckIcon,
  Schedule as ScheduleIcon,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { Project, Requirement, GitHubRepo } from '../types';
import { projectService } from '../services/projectService';
import { githubService } from '../services/githubService';

const DeveloperDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [projects, setProjects] = useState<Project[]>([]);
  const [requirements, setRequirements] = useState<Requirement[]>([]);
  const [githubRepos, setGithubRepos] = useState<GitHubRepo[]>([]);
  const [loading, setLoading] = useState(true);
  const [connectRepoOpen, setConnectRepoOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState('');
  const [selectedRepo, setSelectedRepo] = useState('');
  const [githubConnected, setGithubConnected] = useState(false);
  const [githubUser, setGithubUser] = useState(null);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [projectsData, requirementsData] = await Promise.all([
        projectService.getProjects(),
        projectService.getRequirements(),
      ]);
      setProjects(projectsData);
      setRequirements(requirementsData);

      // Check GitHub connection and load repos
      try {
        const reposData = await githubService.getRepositories();
        setGithubRepos(reposData);
        setGithubConnected(true);
      } catch (error) {
        // GitHub not connected
        setGithubConnected(false);
      }
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleConnectGitHub = async () => {
    try {
      const { authURL } = await githubService.initiateAuth();
      // Open GitHub OAuth in new window
      window.open(authURL, 'github-auth', 'width=600,height=600');
    } catch (error) {
      console.error('Failed to initiate GitHub auth:', error);
    }
  };

  const handleConnectRepo = async () => {
    try {
      const [owner, repo] = selectedRepo.split('/');
      await githubService.connectRepository(selectedProject, owner, repo);
      await loadDashboardData(); // Refresh data
      setConnectRepoOpen(false);
      setSelectedProject('');
      setSelectedRepo('');
    } catch (error) {
      console.error('Failed to connect repository:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'success';
      case 'in_progress': return 'warning';
      case 'pending': return 'default';
      default: return 'default';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'error';
      case 'high': return 'warning';
      case 'medium': return 'info';
      case 'low': return 'default';
      default: return 'default';
    }
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
        <Typography variant="h4" component="h1">
          Welcome, {user?.name}
        </Typography>
        <Typography variant="subtitle1" color="text.secondary">
          Developer Dashboard
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {/* Projects */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6">Assigned Projects</Typography>
                <Box display="flex" gap={1}>
                  {!githubConnected ? (
                    <Button
                      variant="contained"
                      startIcon={<GitHubIcon />}
                      onClick={handleConnectGitHub}
                    >
                      Connect GitHub
                    </Button>
                  ) : (
                    <Button
                      variant="outlined"
                      startIcon={<GitHubIcon />}
                      onClick={() => setConnectRepoOpen(true)}
                    >
                      Connect Repo
                    </Button>
                  )}
                </Box>
              </Box>
              
              <List>
                {projects.map((project) => (
                  <ListItem key={project.id} divider>
                    <ListItemText
                      primary={project.name}
                      secondary={project.description}
                    />
                    <ListItemSecondaryAction>
                      <Box display="flex" gap={1}>
                        <Chip 
                          label={project.status} 
                          color={getStatusColor(project.status) as any}
                          size="small"
                        />
                        <IconButton 
                          size="small" 
                          onClick={() => navigate(`/project/${project.id}`)}
                        >
                          <AssessmentIcon />
                        </IconButton>
                      </Box>
                    </ListItemSecondaryAction>
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* Requirements */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Requirements to Work On
              </Typography>
              
              <List>
                {requirements.map((requirement) => (
                  <ListItem key={requirement.id} divider>
                    <ListItemText
                      primary={requirement.processedText}
                      secondary={`Priority: ${requirement.priority}`}
                    />
                    <ListItemSecondaryAction>
                      <Box display="flex" gap={1}>
                        <Chip 
                          label={requirement.priority} 
                          color={getPriorityColor(requirement.priority) as any}
                          size="small"
                        />
                        <Chip 
                          label={requirement.status} 
                          color={getStatusColor(requirement.status) as any}
                          size="small"
                        />
                      </Box>
                    </ListItemSecondaryAction>
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* GitHub Repositories */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Connected Repositories
              </Typography>
              
              <Grid container spacing={2}>
                {githubRepos.map((repo) => (
                  <Grid item xs={12} sm={6} md={4} key={repo.id}>
                    <Card variant="outlined">
                      <CardContent>
                        <Box display="flex" alignItems="center" gap={1} mb={1}>
                          <GitHubIcon />
                          <Typography variant="h6" noWrap>
                            {repo.name}
                          </Typography>
                        </Box>
                        <Typography variant="body2" color="text.secondary" paragraph>
                          {repo.description}
                        </Typography>
                        <Box display="flex" gap={1}>
                          <Chip label={repo.language} size="small" />
                          <Chip label={`${repo.stars} stars`} size="small" />
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Connect Repository Dialog */}
      <Dialog open={connectRepoOpen} onClose={() => setConnectRepoOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Connect GitHub Repository</DialogTitle>
        <DialogContent>
          <FormControl fullWidth margin="normal">
            <InputLabel>Select Project</InputLabel>
            <Select
              value={selectedProject}
              label="Select Project"
              onChange={(e) => setSelectedProject(e.target.value)}
            >
              {projects.map((project) => (
                <MenuItem key={project.id} value={project.id}>
                  {project.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl fullWidth margin="normal">
            <InputLabel>Select Repository</InputLabel>
            <Select
              value={selectedRepo}
              label="Select Repository"
              onChange={(e) => setSelectedRepo(e.target.value)}
            >
              {githubRepos.map((repo) => (
                <MenuItem key={repo.id} value={repo.fullName}>
                  {repo.fullName} {repo.private && '(Private)'}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConnectRepoOpen(false)}>Cancel</Button>
          <Button 
            onClick={handleConnectRepo} 
            variant="contained"
            disabled={!selectedProject || !selectedRepo}
          >
            Connect
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default DeveloperDashboard;