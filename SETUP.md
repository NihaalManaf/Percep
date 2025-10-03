# Percep Setup Guide

This guide will help you set up the Percep project management platform.

## Prerequisites

Before setting up Percep, make sure you have the following installed:

- **Node.js** (v16 or higher)
- **PostgreSQL** (v12 or higher)
- **Git**

## Quick Start

1. **Install all dependencies:**
   ```bash
   npm run install-all
   ```

2. **Set up environment variables:**
   ```bash
   cp server/.env.example server/.env
   cp client/.env.example client/.env
   ```

3. **Configure your environment:**
   Edit `server/.env` with your database credentials and API keys:
   ```env
   # Database Configuration
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=percep
   DB_USER=your_username
   DB_PASSWORD=your_password

   # JWT Secret (generate a secure random string)
   JWT_SECRET=your_jwt_secret_here

   # GitHub OAuth Integration
   GITHUB_CLIENT_ID=your_github_oauth_app_client_id
   GITHUB_CLIENT_SECRET=your_github_oauth_app_client_secret
   GITHUB_WEBHOOK_SECRET=your_webhook_secret_key

   # API Base URL (for webhook callbacks)
   API_BASE_URL=http://localhost:5000

   # OpenAI Integration (optional)
   OPENAI_API_KEY=your_openai_api_key
   ```

4. **Set up the database:**
   ```bash
   npm run setup-db
   ```

5. **Start the development servers:**
   ```bash
   npm run dev
   ```

The application will be available at:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000

## Manual Setup

If you prefer to set up each component separately:

### Database Setup

1. **Create a PostgreSQL database:**
   ```sql
   CREATE DATABASE percep;
   ```

2. **Update your database credentials in `server/.env`**

3. **Run database migrations:**
   ```bash
   cd server
   node scripts/setup-db.js
   ```

### Backend Setup

1. **Install dependencies:**
   ```bash
   cd server
   npm install
   ```

2. **Start the server:**
   ```bash
   npm run dev
   ```

### Frontend Setup

1. **Install dependencies:**
   ```bash
   cd client
   npm install
   ```

2. **Start the development server:**
   ```bash
   npm start
   ```

## Features Overview

### For Stakeholders
- **Dashboard**: View all your projects and their progress
- **Requirements Management**: Upload and edit product requirements
- **Progress Tracking**: See development progress in non-technical terms
- **Developer Management**: Add and manage developers on projects
- **AI-Powered Processing**: Requirements are automatically processed for clarity

### For Developers
- **Project Access**: View assigned projects and requirements
- **GitHub Integration**: Connect repositories to track commits
- **Technical Requirements**: See AI-processed requirements in developer-friendly format
- **Progress Updates**: Track what's been completed and what's pending

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout user

### Projects
- `GET /api/projects` - Get user's projects
- `POST /api/projects` - Create new project (stakeholders only)
- `GET /api/projects/:id` - Get specific project
- `PUT /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project (stakeholders only)

### Requirements
- `GET /api/requirements` - Get requirements
- `POST /api/requirements` - Create requirement (stakeholders only)
- `PUT /api/requirements/:id` - Update requirement
- `DELETE /api/requirements/:id` - Delete requirement (stakeholders only)

### GitHub Integration
- `POST /api/github/connect` - Connect GitHub repository
- `GET /api/github/repos` - Get user's GitHub repositories
- `GET /api/github/commits/:projectId` - Get project commits
- `POST /api/github/webhook` - GitHub webhook endpoint

## GitHub OAuth App Setup

To enable automatic webhook management:

1. **Go to GitHub Settings > Developer settings > OAuth Apps**
2. **Create a new OAuth App:**
   - **Application name**: `Percep`
   - **Homepage URL**: `http://localhost:3000` (or your domain)
   - **Authorization callback URL**: `http://localhost:3000/github/callback`
3. **Copy the Client ID and Client Secret to your `.env` file**
4. **Generate a webhook secret**: `openssl rand -hex 32`

### How It Works

- **Developers** click "Connect GitHub" in Percep
- **OAuth flow** authorizes Percep to access their repositories
- **Automatic webhook setup** - Percep creates webhooks automatically
- **Real-time updates** - Commits are processed instantly via webhooks
- **No manual configuration** required from developers

## Troubleshooting

### Common Issues

1. **Database Connection Error**
   - Verify PostgreSQL is running
   - Check database credentials in `.env`
   - Ensure the database exists

2. **Port Already in Use**
   - Change the port in `server/.env` (PORT=5001)
   - Update `client/.env` accordingly (REACT_APP_API_URL=http://localhost:5001/api)

3. **GitHub Integration Not Working**
   - Verify GitHub OAuth app is configured correctly
   - Check callback URL matches your domain
   - Ensure webhook secret is set correctly
   - Check that developers have authorized the app

4. **AI Processing Not Working**
   - Verify OpenAI API key is valid
   - Check API key has sufficient credits
   - Fallback processing will be used if AI is unavailable

### Development Tips

- Use `npm run dev` to start both frontend and backend simultaneously
- Check browser console and server logs for debugging
- Use the API health endpoint: `GET /api/health`
- Database changes require restarting the server

## Production Deployment

For production deployment:

1. **Build the frontend:**
   ```bash
   npm run build
   ```

2. **Set production environment variables**
3. **Use a process manager like PM2**
4. **Set up reverse proxy (nginx)**
5. **Configure SSL certificates**
6. **Set up database backups**

## Support

For issues and questions:
- Check the GitHub issues: https://github.com/NihaalManaf/Percep/issues
- Review the API documentation
- Check server logs for error details