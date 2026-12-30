# DevFlow — System Architecture

## 1. Overview

DevFlow is a full-stack collaborative project management application designed to help users organize workspaces, manage projects, track tasks, collaborate with team members, and share files.

The application follows a client-server architecture with a RESTful API.

## 2. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, JavaScript |
| UI Styling | CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt |
| File Storage | Cloudinary |
| Email Service | Resend |
| Frontend Hosting | Vercel |
| Backend Hosting | Render |
| Database Hosting | MongoDB Atlas |

## 3. High-Level Architecture

```mermaid
flowchart TD
    U[User / Browser]
    FE[React Frontend - Vercel]
    API[Express REST API - Render]
    AUTH[Authentication & Authorization]
    DB[(MongoDB Atlas)]
    CLOUD[Cloudinary File Storage]
    EMAIL[Resend Email Service]

    U --> FE
    FE -->|HTTP / JSON| API
    API --> AUTH
    AUTH --> DB
    API --> DB
    API --> CLOUD
    API --> EMAIL
```

## 4. Application Components

### Frontend

The React frontend provides the user interface and handles:

- User registration and login.
- Workspace and member management.
- Project creation and management.
- Task creation, assignment and status tracking.
- Notes and notifications.
- File upload and download.
- Password recovery.

The frontend communicates with the backend through REST API requests.

### Backend

The Express.js backend handles:

- API routing and request processing.
- Authentication and authorization.
- Workspace and project access control.
- Task and collaboration operations.
- Input validation and error handling.
- File storage integration.
- Transactional email delivery.

The backend is organized into routes, controllers, middleware, models, services, configuration and utility modules.

### Database

MongoDB stores application data, including:

- Users
- Workspaces
- Projects
- Tasks
- Comments
- Notes
- Notifications
- Files
- Revoked tokens

Mongoose provides schema definitions, validation and database operations.

### External Services

- **Cloudinary:** Stores uploaded files.
- **Resend:** Sends password-reset emails.

## 5. Authentication and Authorization

1. A user submits login credentials.
2. The backend validates the credentials.
3. bcrypt verifies the password.
4. The backend issues a signed JWT.
5. The frontend stores the token according to the Remember Me selection.
6. Authenticated API requests include the JWT.
7. Authentication middleware verifies the token and checks whether it has been revoked or invalidated by a password change.
8. Authorization middleware checks access to protected resources.

## 6. Deployment Architecture

| Component | Hosting |
|---|---|
| React application | Vercel |
| Express API | Render |
| MongoDB database | MongoDB Atlas |
| Uploaded files | Cloudinary |
| Password-reset emails | Resend |

The deployed frontend communicates with the backend using HTTPS. The backend connects to MongoDB Atlas and the configured external services.