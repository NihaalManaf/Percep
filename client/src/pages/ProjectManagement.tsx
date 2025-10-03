import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Button,
  Grid,
  Chip,
  Tabs,
  Tab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Add as AddIcon,
  Edit as EditIcon,
  GitHub as GitHubIcon,
  Assessment as AssessmentIcon,
  Code as CodeIcon,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { Project, Requirement, Commit } from '../types';
import { projectService } from '../services/projectService';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`project-tabpanel-${index}`}
      aria-labelledby={`project-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const ProjectManagement: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [project, setProject] = useState<Project | null>(null);
  const [requirements, setRequirements] = useState<Requirement[]>([]);
  const [commits, setCommits] = useState<Commit[]>([]);
  const [loading, setLoading] = useState(true);
  const [tabValue, setTabValue] = useState(0);
  const [newRequirementOpen, setNewRequirementOpen] = useState(false);
  const [newRequirement, setNewRequirement] = useState('');

  useEffect(() => {
    if (projectId) {
      loadProjectData();
    }
  }, [projectId]);

  const loadProjectData = async () => {
    try {
      const [projectData, requirementsData, commitsData] = await Promise.all([
        projectService.getProject(projectId!),
        projectService.getRequirements(projectId),
        projectService.getCommits(projectId!),
      ]);
      setProject(projectData);
      setRequirements(requirementsData);
      setCommits(commitsData);
    } catch (error) {
      console.error('Failed to load project data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRequirement = async () => {
    try {
      const requirement = await projectService.createRequirement({
        projectId: projectId!,
        originalText: newRequirement,
      });
      setRequirements([...requirements, requirement]);
      setNewRequirement('');
      setNewRequirementOpen(false);
    } catch (error) {
      console.error('Failed to create requirement:', error);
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

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Typography>Loading...</Typography>
      </Container>
    );
  }

  if (!project) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Typography>Project not found</Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box display="flex" alignItems="center" gap={2} mb={4}>
        <IconButton onClick={() => navigate(-1)}>
          <ArrowBackIcon />
        </IconButton>
        <Box>
          <Typography variant="h4" component="h1">
            {project.name}
          </Typography>
          <Typography variant="subtitle1" color="text.secondary">
            {project.description}
          </Typography>
        </Box>
        <Box ml="auto">
          <Chip label={project.status} color={getStatusColor(project.status) as any} />
        </Box>
      </Box>

      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs value={tabValue} onChange={(e, newValue) => setTabValue(newValue)}>
          <Tab label="Requirements" icon={<AssessmentIcon />} />
          <Tab label="Progress" icon={<CodeIcon />} />
          <Tab label="GitHub" icon={<GitHubIcon />} />
        </Tabs>
      </Box>

      {/* Requirements Tab */}
      <TabPanel value={tabValue} index={0}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h6">Project Requirements</Typography>
          {user?.role === 'stakeholder' && (
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => setNewRequirementOpen(true)}
            >
              Add Requirement
            </Button>
          )}
        </Box>

        <List>
          {requirements.map((requirement) => (
            <ListItem key={requirement.id} divider>
              <ListItemText
                primary={requirement.processedText}
                secondary={`Original: ${requirement.originalText}`}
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
                  {user?.role === 'stakeholder' && (
                    <IconButton size="small">
                      <EditIcon />
                    </IconButton>
                  )}
                </Box>
              </ListItemSecondaryAction>
            </ListItem>
          ))}
        </List>
      </TabPanel>

      {/* Progress Tab */}
      <TabPanel value={tabValue} index={1}>
        <Typography variant="h6" gutterBottom>
          Development Progress
        </Typography>
        
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Requirements Status
                </Typography>
                <Box display="flex" flexDirection="column" gap={1}>
                  <Box display="flex" justifyContent="space-between">
                    <Typography>Completed</Typography>
                    <Typography>
                      {requirements.filter(r => r.status === 'completed').length}
                    </Typography>
                  </Box>
                  <Box display="flex" justifyContent="space-between">
                    <Typography>In Progress</Typography>
                    <Typography>
                      {requirements.filter(r => r.status === 'in_progress').length}
                    </Typography>
                  </Box>
                  <Box display="flex" justifyContent="space-between">
                    <Typography>Pending</Typography>
                    <Typography>
                      {requirements.filter(r => r.status === 'pending').length}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Recent Activity
                </Typography>
                <List dense>
                  {commits.slice(0, 5).map((commit) => (
                    <ListItem key={commit.id}>
                      <ListItemText
                        primary={commit.processedMessage}
                        secondary={`${commit.author} - ${new Date(commit.timestamp).toLocaleDateString()}`}
                      />
                    </ListItem>
                  ))}
                </List>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </TabPanel>

      {/* GitHub Tab */}
      <TabPanel value={tabValue} index={2}>
        <Typography variant="h6" gutterBottom>
          GitHub Integration
        </Typography>
        
        {project.githubRepo ? (
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Connected Repository
              </Typography>
              <Typography variant="body1" gutterBottom>
                {project.githubRepo}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Repository is connected and receiving webhook updates.
              </Typography>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                No Repository Connected
              </Typography>
              <Typography variant="body2" color="text.secondary" paragraph>
                Connect a GitHub repository to track commits and development progress.
              </Typography>
              <Button variant="contained" startIcon={<GitHubIcon />}>
                Connect Repository
              </Button>
            </CardContent>
          </Card>
        )}
      </TabPanel>

      {/* New Requirement Dialog */}
      <Dialog open={newRequirementOpen} onClose={() => setNewRequirementOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add New Requirement</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Requirement Description"
            fullWidth
            multiline
            rows={4}
            variant="outlined"
            value={newRequirement}
            onChange={(e) => setNewRequirement(e.target.value)}
            placeholder="Describe what needs to be built or implemented..."
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setNewRequirementOpen(false)}>Cancel</Button>
          <Button 
            onClick={handleCreateRequirement} 
            variant="contained"
            disabled={!newRequirement.trim()}
          >
            Add Requirement
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default ProjectManagement;