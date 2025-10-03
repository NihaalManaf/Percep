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
  Fab,
} from '@mui/material';
import {
  Add as AddIcon,
  Visibility as ViewIcon,
  Edit as EditIcon,
  People as PeopleIcon,
  Assessment as AssessmentIcon,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { Project, Requirement, ProgressUpdate } from '../types';
import { projectService } from '../services/projectService';

const StakeholderDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [projects, setProjects] = useState<Project[]>([]);
  const [requirements, setRequirements] = useState<Requirement[]>([]);
  const [progressUpdates, setProgressUpdates] = useState<ProgressUpdate[]>([]);
  const [loading, setLoading] = useState(true);
  const [newProjectOpen, setNewProjectOpen] = useState(false);
  const [newProject, setNewProject] = useState({ name: '', description: '' });

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [projectsData, requirementsData, progressData] = await Promise.all([
        projectService.getProjects(),
        projectService.getRequirements(),
        projectService.getProgressUpdates(),
      ]);
      setProjects(projectsData);
      setRequirements(requirementsData);
      setProgressUpdates(progressData);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProject = async () => {
    try {
      const project = await projectService.createProject(newProject);
      setProjects([...projects, project]);
      setNewProject({ name: '', description: '' });
      setNewProjectOpen(false);
    } catch (error) {
      console.error('Failed to create project:', error);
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

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
        <Typography variant="h4" component="h1">
          Welcome, {user?.name}
        </Typography>
        <Typography variant="subtitle1" color="text.secondary">
          Stakeholder Dashboard
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {/* Projects Overview */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6">Your Projects</Typography>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => setNewProjectOpen(true)}
                >
                  New Project
                </Button>
              </Box>
              
              <Grid container spacing={2}>
                {projects.map((project) => (
                  <Grid item xs={12} sm={6} key={project.id}>
                    <Card variant="outlined">
                      <CardContent>
                        <Typography variant="h6" gutterBottom>
                          {project.name}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" paragraph>
                          {project.description}
                        </Typography>
                        <Box display="flex" justifyContent="space-between" alignItems="center">
                          <Chip 
                            label={project.status} 
                            color={getStatusColor(project.status) as any}
                            size="small"
                          />
                          <Box>
                            <IconButton 
                              size="small" 
                              onClick={() => navigate(`/project/${project.id}`)}
                            >
                              <ViewIcon />
                            </IconButton>
                            <IconButton size="small">
                              <EditIcon />
                            </IconButton>
                          </Box>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Quick Stats */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Quick Stats
              </Typography>
              <Box display="flex" flexDirection="column" gap={2}>
                <Box display="flex" alignItems="center" gap={1}>
                  <AssessmentIcon color="primary" />
                  <Typography>
                    {requirements.filter(r => r.status === 'completed').length} / {requirements.length} Requirements Completed
                  </Typography>
                </Box>
                <Box display="flex" alignItems="center" gap={1}>
                  <PeopleIcon color="primary" />
                  <Typography>
                    {projects.reduce((acc, p) => acc + p.developers.length, 0)} Developers Active
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>

          {/* Recent Progress */}
          <Card sx={{ mt: 2 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Recent Progress
              </Typography>
              <List dense>
                {progressUpdates.slice(0, 5).map((update) => (
                  <ListItem key={update.id}>
                    <ListItemText
                      primary={update.summary}
                      secondary={new Date(update.timestamp).toLocaleDateString()}
                    />
                    <ListItemSecondaryAction>
                      <Chip 
                        label={update.status} 
                        color={getStatusColor(update.status) as any}
                        size="small"
                      />
                    </ListItemSecondaryAction>
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* New Project Dialog */}
      <Dialog open={newProjectOpen} onClose={() => setNewProjectOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Create New Project</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Project Name"
            fullWidth
            variant="outlined"
            value={newProject.name}
            onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
          />
          <TextField
            margin="dense"
            label="Description"
            fullWidth
            multiline
            rows={3}
            variant="outlined"
            value={newProject.description}
            onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setNewProjectOpen(false)}>Cancel</Button>
          <Button onClick={handleCreateProject} variant="contained">Create</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default StakeholderDashboard;