# DevFlow — REST API Documentation

## 1. API Overview

DevFlow provides a RESTful API built using Node.js and Express.js.

**Production Base URL:**

`https://devflow-9122.onrender.com/api`

**Local Base URL:**

`http://localhost:5500/api`

**Content Type:** `application/json`

Most protected endpoints require JWT authentication.

## 2. Authentication

For protected endpoints, include the JWT in the request header:

```http
Authorization: Bearer <JWT_TOKEN>
```

### Authentication Endpoints

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| POST | `/auth/register` | Register a user | No |
| POST | `/auth/login` | Authenticate a user | No |
| POST | `/auth/logout` | Log out and revoke token | Yes |
| GET | `/users/me` | Retrieve current user profile | Yes |
| POST | `/auth/forgot-password` | Request password reset | No |
| POST | `/auth/reset-password` | Reset password using token | No |

## 3. Workspace Endpoints

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/workspaces` | Create workspace | Authenticated |
| GET | `/workspaces` | Retrieve accessible workspaces | Authenticated |
| PUT | `/workspaces/:id` | Update workspace | Owner |
| DELETE | `/workspaces/:id` | Delete workspace | Owner |
| POST | `/workspaces/:id/members` | Add workspace member | Owner |

## 4. Project Endpoints

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/project` | Create project | Workspace owner |
| GET | `/project/workspace/:workspaceId` | Get workspace projects | Authorized member |
| GET | `/project/:id` | Get project details | Authorized member |
| PUT | `/project/:id` | Update project | Authorized user |
| DELETE | `/project/:id` | Delete project | Authorized user |

## 5. Task Endpoints

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/tasks` | Create task | Authenticated and authorized |
| GET | `/tasks` | Retrieve tasks with supported filters and pagination | Authenticated |
| GET | `/tasks/project/:projectId` | Get project tasks | Authorized member |
| PUT | `/tasks/:id` | Update task | Authorized user |
| DELETE | `/tasks/:id` | Delete task | Authorized user |

### Task Search and Pagination

The task listing endpoint supports query parameters for workspace-scoped retrieval, search and filtering, including pagination.

Example:

```http
GET /tasks?workspace=<workspaceId>&page=1&limit=20
```

Additional supported filters include task status, priority and search text.

## 6. Comment Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/comments` | Add a comment |
| GET | `/comments/task/:taskId` | Retrieve task comments |
| DELETE | `/comments/:id` | Delete a comment |

All comment endpoints require authentication and appropriate resource access.

## 7. Notes Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/notes` | Create a note |
| GET | `/notes/project/:projectId` | Retrieve project notes |
| PUT | `/notes/:id` | Update a note |
| DELETE | `/notes/:id` | Delete a note |

All notes endpoints require authentication and appropriate project access.

## 8. Notification Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/notifications/` | Retrieve notifications |
| GET | `/notifications/unread-count` | Get unread notification count |
| PATCH | `/notifications/:id/read` | Mark notification as read |

All notification endpoints require authentication.

## 9. File Management Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/upload` | Upload a file |
| GET | `/files/project/:projectId` | Retrieve project files |
| GET | `/files/:id/download` | Download a file |
| DELETE | `/files/:id` | Delete a file |

### File Upload

Uploads use `multipart/form-data`.

**Form field:**

`file`

Supported file types:

- PDF
- PNG
- JPEG / JPG
- TXT

Maximum upload size: 10 MB.

File content is stored in Cloudinary, while file metadata is stored in MongoDB.

## 10. Error Handling

The API uses appropriate HTTP status codes to communicate request outcomes.

| Status Code | Meaning |
|---|---|
| 200 | Request successful |
| 201 | Resource created |
| 400 | Invalid request |
| 401 | Authentication required or invalid |
| 403 | Insufficient permissions |
| 404 | Resource or endpoint not found |
| 409 | Resource conflict |
| 415 | Unsupported media type |
| 500 | Internal server error |

Actual status codes depend on the endpoint and error condition.

## 11. Security

The API implements:

- JWT-based authentication.
- bcrypt password hashing.
- Authentication rate limiting.
- Workspace and project-level authorization.
- Token revocation during logout.
- Password-reset tokens with expiry.
- Request validation and centralized error handling.
- File type and file size validation.
- CORS restrictions for configured frontend origins.

## 12. API Architecture

The backend separates responsibilities into:

- **Routes:** Define API endpoints.
- **Controllers:** Process requests and responses.
- **Middleware:** Authentication, authorization and validation.
- **Models:** Define MongoDB schemas.
- **Services:** Handle reusable external service operations.
- **Utilities:** Provide shared application functionality.