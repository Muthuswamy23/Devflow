# API Documentation — DevFlow

## Base URL

```text
http://localhost:5500/api
```

Authentication:

Protected routes require:

```http
Authorization: Bearer <JWT_TOKEN>
```

---

# AUTH

## Register User

### Method

```http
POST
```

### Endpoint

```http
/auth/register
```

### Auth Required

```text
No
```

### Input

```json
{
  "name": "John",
  "email": "john@example.com",
  "password": "123456"
}
```

### Output

```json
{
  "success": true,
  "message": "User registered"
}
```

### Errors

```text
400 Validation Error
409 Email Already Exists
```

---

## Login User

### Method

```http
POST
```

### Endpoint

```http
/auth/login
```

### Auth Required

```text
No
```

### Input

```json
{
  "email": "john@example.com",
  "password": "123456"
}
```

### Output

```json
{
  "success": true,
  "token": "JWT_TOKEN"
}
```

### Errors

```text
401 Invalid Credentials
```

---

# WORKSPACE

## Create Workspace

### Method

```http
POST
```

### Endpoint

```http
/workspaces
```

### Auth Required

```text
Yes
```

### Input

```json
{
  "name": "Final Year Project",
  "description": "DevFlow Workspace"
}
```

### Output

```json
{
  "success": true,
  "data": {}
}
```

### Errors

```text
401 Unauthorized
400 Validation Error
```

---

## Get My Workspaces

### Method

```http
GET
```

### Endpoint

```http
/workspaces
```

### Auth Required

```text
Yes
```

### Output

```json
{
  "success": true,
  "data": []
}
```

### Errors

```text
401 Unauthorized
```

---

# PROJECT

## Create Project

### Method

```http
POST
```

### Endpoint

```http
/projects
```

### Auth Required

```text
Yes
```

### Input

```json
{
  "name": "Backend Development",
  "workspaceId": "workspace_id"
}
```

### Output

```json
{
  "success": true,
  "data": {}
}
```

### Errors

```text
404 Workspace Not Found
403 Forbidden
```

---

## Get Workspace Projects

### Method

```http
GET
```

### Endpoint

```http
/projects/workspace/:workspaceId
```

### Auth Required

```text
Yes
```

### Output

```json
{
  "success": true,
  "data": []
}
```

### Errors

```text
404 Not Found
```

---

# TASK

## Create Task

### Method

```http
POST
```

### Endpoint

```http
/tasks
```

### Auth Required

```text
Yes
```

### Input

```json
{
  "title": "Build JWT",
  "status": "todo",
  "priority": "high",
  "projectId": "project_id"
}
```

### Output

```json
{
  "success": true,
  "data": {}
}
```

### Errors

```text
400 Validation Error
403 Forbidden
```

---

## Get Tasks

### Method

```http
GET
```

### Endpoint

```http
/tasks
```

### Auth Required

```text
Yes
```

### Query

```http
?status=todo
?priority=high
?query=auth
```

### Output

```json
{
  "success": true,
  "data": []
}
```

---

# COMMENT

## Add Comment

### Method

```http
POST
```

### Endpoint

```http
/comments
```

### Auth Required

```text
Yes
```

### Input

```json
{
  "content": "JWT completed",
  "taskId": "task_id"
}
```

### Output

```json
{
  "success": true
}
```

---

# FILE

## Upload File

### Method

```http
POST
```

### Endpoint

```http
/files/upload
```

### Auth Required

```text
Yes
```

### Input

```text
multipart/form-data
```

Allowed:

```text
pdf
jpg
jpeg
png
txt
```

### Output

```json
{
  "success": true,
  "file": {}
}
```

### Errors

```text
400 Invalid File Type
413 File Too Large
```

---

# NOTIFICATION

## Get Notifications

### Method

```http
GET
```

### Endpoint

```http
/notifications
```

### Auth Required

```text
Yes
```

### Output

```json
{
  "success": true,
  "data": []
}
```

---

## Mark Notification Read

### Method

```http
PATCH
```

### Endpoint

```http
/notifications/:id/read
```

### Auth Required

```text
Yes
```

### Output

```json
{
  "success": true
}
```

---

# Standard Response Format

Success:

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {}
}
```

Error:

```json
{
  "success": false,
  "message": "Something went wrong"
}
```
