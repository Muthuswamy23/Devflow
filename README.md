# DevFlow — Project Collaboration Platform

A full-stack project management and collaboration platform designed to help teams organize workspaces, manage projects, track tasks, share files, and collaborate efficiently.

**Live Application:** https://devflow--app.vercel.app

**Backend API:** https://devflow-9122.onrender.com

---

## Overview

DevFlow is a web-based collaboration platform that brings project organization and task management into one place.

Users can create workspaces, collaborate with team members, manage projects, assign tasks, track progress, exchange comments, maintain project notes, and share files.

The application follows a client-server architecture with a React frontend, Node.js and Express backend, and MongoDB database.

## Application Screenshots

### Login
![DevFlow Login](screenshots/login.webp)

### Dashboard
![DevFlow Dashboard](screenshots/dashboard.webp)

### Projects Management
![DevFlow Projects](screenshots/projects.webp)

### Task Management
![DevFlow Tasks](screenshots/tasks.webp)

### Workspace Collaboration
![DevFlow Workspace Members](screenshots/workspace-members.webp)

## Features

### Authentication and Account Management
- User registration and login.
- JWT-based authentication.
- Remember Me functionality using browser storage.
- Forgot password and secure password reset workflow.
- Password hashing using bcrypt.
- Logout with token revocation.
- Password-change invalidation of previously issued sessions.

### Workspace Management
- Create, update, and delete workspaces.
- Invite team members.
- Role-based workspace access.
- Workspace-level data isolation.

### Project Management
- Create and manage projects.
- Associate projects with workspaces.
- Project-level member and role management.
- Protected project operations.

### Task Management
- Create, update, and delete tasks.
- Assign tasks to team members.
- Manage task status and priority.
- Search and filter tasks.
- Paginated task retrieval.
- Task-level comments.

### Collaboration
- Add and manage comments.
- Create, update, and delete project notes.
- Notifications and unread notification counts.
- Upload, download, and delete project files.

### File Management
- File upload validation.
- Supported formats: PDF, PNG, JPEG, and TXT.
- Maximum upload size: 10 MB.
- Cloudinary-based file storage.
- Authenticated file downloads.

### Additional Features
- Responsive user interface.
- Account settings.
- Terms and Conditions.
- Privacy Policy.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, JavaScript, HTML, CSS |
| Build Tool | Vite |
| Routing | React Router |
| HTTP Client | Axios |
| Icons | Lucide React |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| Authentication | JSON Web Tokens |
| Password Security | bcrypt |
| File Storage | Cloudinary |
| Transactional Email | Resend |
| Testing | Jest, Supertest |
| Frontend Linting | ESLint |
| Frontend Hosting | Vercel |
| Backend Hosting | Render |

---

## Application Architecture

DevFlow uses a three-layer client-server architecture.

```mermaid
flowchart TB
    U[User / Browser]

    subgraph Frontend["Frontend — React + Vite"]
        UI[React Components and Pages]
        ROUTER[React Router]
        API[Axios API Client]
        AUTH[Authentication Context]
    end

    subgraph Backend["Backend — Node.js + Express"]
        ROUTES[API Routes]
        MW[Authentication and Authorization Middleware]
        CTRL[Controllers]
        SERVICES[Services and Utilities]
    end

    subgraph Infrastructure["External Services"]
        DB[(MongoDB Atlas)]
        STORAGE[Cloudinary]
        EMAIL[Resend]
    end

    U --> UI
    UI --> ROUTER
    ROUTER --> AUTH
    AUTH --> API
    API --> ROUTES
    ROUTES --> MW
    MW --> CTRL
    CTRL --> SERVICES
    SERVICES --> DB
    SERVICES --> STORAGE
    SERVICES --> EMAIL
```

### Request Lifecycle

1. A user interacts with the React frontend.
2. Axios sends an HTTP request to the backend API.
3. Express routes direct the request to the appropriate middleware and controller.
4. Authentication and authorization middleware validate access where required.
5. Controllers execute business logic and interact with MongoDB through Mongoose.
6. External services handle file storage and transactional email where applicable.
7. The backend returns a structured response to the frontend.

---

## Project Structure

```text
devflow/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   └── utils/
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   └── utils/
│   ├── tests/
│   ├── server.js
│   └── package.json
│
└── README.md
```

---

## Database Design

MongoDB is used as the primary database, with Mongoose schemas defining application entities.

| Collection | Responsibility |
|---|---|
| Users | User accounts and authentication information |
| Workspaces | Workspace ownership and membership |
| Projects | Projects associated with workspaces |
| Tasks | Project tasks, status, priority, and assignments |
| Comments | Task-related discussions |
| Notes | Project notes |
| Notifications | User notifications |
| Files | Uploaded file metadata and storage references |
| RevokedTokens | Revoked authentication token hashes |

The data model uses MongoDB references to associate users, workspaces, projects, tasks, comments, notes, notifications, and files.

Indexes are used for frequently queried fields to improve retrieval efficiency.

---

## Security and Reliability

Security and backend reliability were considered throughout development.

- JWT-based authentication.
- Password hashing with bcrypt.
- Explicit JWT algorithm verification.
- Revoked-token tracking for logout.
- Password-reset tokens stored as hashes with expiration.
- Atomic password-reset token consumption to prevent reuse.
- Role-based authorization.
- Workspace and project access checks.
- Request validation and MongoDB ObjectId validation.
- File type and file signature validation.
- File upload size restrictions.
- Helmet security headers.
- CORS origin restrictions.
- Authentication rate limiting.
- Centralized error handling.
- Protected file download operations.

---

## Testing

Backend testing is implemented using Jest and Supertest.

The test suite covers areas including:

- Authentication and password changes.
- Password reset validation and token expiration.
- Concurrent password-reset requests.
- Workspace and project authorization.
- Task search and pagination.
- Error handling.
- Workspace member operations.

Frontend quality checks use ESLint and the Vite production build.

Run the backend tests:

```bash
cd backend
npm test
```

Run frontend linting:

```bash
cd frontend
npm run lint
```

Build the frontend:

```bash
npm run build
```

---

## Local Development Setup

### Prerequisites

- Node.js
- npm
- MongoDB Atlas account
- Cloudinary account
- Resend account for password-reset emails

### 1. Clone the repository

```bash
git clone https://github.com/Muthuswamy23/Devflow.git
cd Devflow
```

### 2. Configure the backend

```bash
cd backend
npm install
```

Create a `.env` file using the following variable names:

```env
PORT=5500
NODE_ENV=development
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
FRONTEND_URL=http://localhost:5173

CLOUDINARY_CLOUD_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

RESEND_API_KEY=your_resend_api_key
EMAIL_FROM=your_verified_sender
PASSWORD_RESET_URL=http://localhost:5173/reset-password
```

Never commit `.env` files or expose credentials in the repository.

Start the backend:

```bash
npm start
```

### 3. Configure the frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file:

```env
VITE_API_BASE_URL=http://localhost:5500/api
```

Start the frontend:

```bash
npm run dev
```

Open:

```text
http://localhost:5173
```

---

## Deployment

The application is deployed using:

- **Frontend:** Vercel
- **Backend:** Render
- **Database:** MongoDB Atlas
- **File Storage:** Cloudinary
- **Email Service:** Resend

Live application: https://devflow--app.vercel.app

Backend health endpoint: https://devflow-9122.onrender.com

Note: The backend uses Render's free-tier hosting, which may introduce cold-start delays after inactivity.

---

## Future Improvements

- Real-time collaboration using WebSockets.
- Advanced project analytics and reporting.
- Activity history and audit logs.
- More granular permission management.
- Automated CI/CD pipelines.
- Expanded automated frontend and end-to-end testing.

---

## Author

**Muthuswamy P**

GitHub: https://github.com/Muthuswamy23

---

*DevFlow — Plan. Collaborate. Achieve.*