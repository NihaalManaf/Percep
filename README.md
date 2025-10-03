# Percep - Project Management Platform

A comprehensive project management platform that bridges the gap between non-technical stakeholders and developers.

## Features

### For Non-Technical Stakeholders
- Upload and manage product requirements
- View developer progress in non-technical terms
- Add and manage developers on projects
- Edit AI-understood requirements for accuracy
- Track commits and pushes in simplified format

### For Developers
- View product requirements set by stakeholders
- Connect GitHub repositories to projects
- Track what has been accomplished and what's pending
- Access technical project details

## User Stories

1. **As a non-tech stakeholder**, I must be able to upload product requirements for overall project management
2. **As a developer**, I must be able to view the product requirements set by the non-tech stakeholder
3. **As a developer**, I must be able to view what has been done and what has yet to be accomplished
4. **As a developer**, I must be able to connect my GitHub repo to the project
5. **As a non-tech stakeholder**, I must be able to view commits and pushes done by all developers in a non-technical manner
6. **As a non-tech stakeholder**, I must be able to add developers to my project to track work and progress
7. **As a non-tech stakeholder**, I must be able to edit the requirements understood by AI to ensure accuracy in project management

## Tech Stack

- **Frontend**: React.js with TypeScript
- **Backend**: Node.js with Express
- **Database**: PostgreSQL
- **Authentication**: JWT
- **GitHub Integration**: GitHub API
- **AI Integration**: OpenAI API for requirement processing

## Getting Started

1. Install dependencies:
   ```bash
   npm run install-all
   ```

2. Set up environment variables:
   ```bash
   cp server/.env.example server/.env
   cp client/.env.example client/.env
   ```

3. Start development servers:
   ```bash
   npm run dev
   ```

## Project Structure

```
percep/
├── client/          # React frontend
├── server/          # Node.js backend
├── shared/          # Shared types and utilities
└── docs/           # Documentation
```