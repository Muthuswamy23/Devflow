# DevFlow — Smart Task & Collaboration Platform

## Project Overview

DevFlow is a backend-driven collaboration platform that helps users organize work using workspaces, projects, tasks, notes, file uploads, and notifications.

It supports secure authentication, role-based access control, project collaboration, and efficient task management.

---

## Problem Statement

Managing projects across teams becomes difficult when tasks, files, notes, and communication are scattered across different platforms.

DevFlow solves this by providing a centralized workspace where users can:

- Create and manage workspaces
- Organize projects
- Track tasks
- Upload files
- Store notes and snippets
- Receive notifications
- Collaborate securely

---

## Features

### Authentication
- User registration
- Login
- JWT authentication
- Protected routes

### Workspace Management
- Create workspace
- Get workspace
- Update workspace
- Delete workspace

### Project Management
- Create projects
- View projects
- Update projects
- Delete projects

### Task Management
- Create tasks
- Update status
- Delete tasks
- Priority system

### Collaboration
- Comments
- Notes
- File uploads
- Notifications

### Search & Filtering
- Search projects
- Search tasks
- Filter by:
  - Status
  - Priority
  - Workspace

### Permissions
- Owner
- Member
- Access control

---

## Tech Stack

### Backend
- Node.js
- Express.js

### Database
- MongoDB
- Mongoose

### Authentication
- JWT
- bcrypt

### File Handling
- Multer

### Tools
- Postman
- Git
- GitHub

---

## Architecture

User
→ Workspace
→ Project
→ Task
→ Comments

Additional Modules:

- Notes
- Files
- Notifications

Folder Structure:

```text
src/
├── controllers/
├── models/
├── routes/
├── middleware/
├── services/
├── utils/
├── uploads/
├── config/
└── docs/
```

---

## Installation

Clone repository:

```bash
git clone <repo-url>
```

Install packages:

```bash
npm install
```

Create:

```env
.env
```

Add:

```env
PORT=
MONGO_URI=
JWT_SECRET=
```

Run:

```bash
npm run dev
```

Server:

```text
http://localhost:5000
```

---

## API Endpoints

### Auth

```http
POST /api/auth/register
POST /api/auth/login
GET /api/user/me
```

### Workspace

```http
POST /api/workspaces
GET /api/workspaces
PUT /api/workspaces/:id
DELETE /api/workspaces/:id
```

### Projects

```http
POST /api/projects
GET /api/projects
PUT /api/projects/:id
DELETE /api/projects/:id
```

### Tasks

```http
POST /api/tasks
GET /api/tasks
PUT /api/tasks/:id
DELETE /api/tasks/:id
```

### Notes

```http
POST /api/notes
GET /api/notes
```

### Files

```http
POST /api/files/upload
GET /api/files
```

### Notifications

```http
GET /api/notifications
PATCH /api/notifications/:id/read
```

---

## Future Scope

- Real-time collaboration
- WebSocket notifications
- Email notifications
- Dashboard analytics
- Calendar integration
- AI task suggestions
- Docker deployment
- Cloud file storage
- Mobile application

---

## Author

Final Year Project

Developed by:
Your Name