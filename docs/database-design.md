# DevFlow — Database Design

## 1. Database Overview

DevFlow uses MongoDB as its primary database and Mongoose as its Object Data Modeling (ODM) library.

The database stores user accounts, workspaces, projects, tasks, collaboration data, notifications and file metadata.

The application uses MongoDB document references to represent relationships between most collections. Workspace membership is maintained as an embedded array within workspace documents.

## 2. Collections

| Collection | Purpose |
|---|---|
| Users | Stores user account and authentication information |
| Workspaces | Stores workspaces, owners and members |
| Projects | Stores projects belonging to workspaces |
| Tasks | Stores tasks associated with projects |
| Comments | Stores task discussions |
| Notes | Stores project-related notes |
| Notifications | Stores user notifications |
| Files | Stores uploaded file metadata and storage references |
| RevokedTokens | Tracks invalidated authentication tokens |

## 3. Entity Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ WORKSPACE : owns
    USER ||--o{ NOTIFICATION : receives
    USER ||--o{ REVOKED_TOKEN : invalidates
    WORKSPACE ||--o{ PROJECT : contains
    WORKSPACE }o--o{ USER : includes_members
    PROJECT ||--o{ TASK : contains
    PROJECT ||--o{ NOTE : contains
    PROJECT ||--o{ FILE : stores
    TASK ||--o{ COMMENT : has

    USER {
        ObjectId _id
        string name
        string email
        string password
        date passwordChangedAt
    }

    WORKSPACE {
        ObjectId _id
        ObjectId owner
        array members
        string name
    }

    PROJECT {
        ObjectId _id
        ObjectId workspace
        string name
        string description
    }

    TASK {
        ObjectId _id
        ObjectId project
        string title
        string status
        string priority
    }

    COMMENT {
        ObjectId _id
        ObjectId task
        ObjectId user
        string content
    }

    NOTE {
        ObjectId _id
        ObjectId project
        string title
        string content
    }

    NOTIFICATION {
        ObjectId _id
        ObjectId user
        string message
    }

    FILE {
        ObjectId _id
        ObjectId project
        string filename
    }

    REVOKED_TOKEN {
        ObjectId _id
        ObjectId user
        string tokenHash
        date expiresAt
    }
```

## 4. Relationships

### User and Workspace

- A user can own multiple workspaces.
- A workspace has one owner.
- A workspace can contain multiple members.
- Member information is embedded in the workspace document.

### Workspace and Project

- A workspace can contain multiple projects.
- Each project references its parent workspace.

### Project and Task

- A project can contain multiple tasks.
- Each task references its parent project.

### Task and Comment

- A task can have multiple comments.
- Each comment references the task and its author.

### Project and Note

- A project can have multiple notes.
- Each note references its parent project.

### Project and File

- A project can have multiple uploaded files.
- File documents store metadata and references to externally stored file content.

### User and Notification

- A user can receive multiple notifications.
- Each notification references its recipient.

## 5. Database Indexing

Indexes are used to improve query performance.

Important indexes include:

| Collection | Indexed Fields | Purpose |
|---|---|---|
| Users | email | Unique user lookup |
| Workspaces | owner | Find owned workspaces |
| Workspaces | members.user | Find workspaces by member |
| Projects | workspace | Find projects by workspace |
| Tasks | project, createdAt | Retrieve project tasks efficiently |
| Comments | task, createdAt | Retrieve task comments |
| Notes | project, createdAt | Retrieve project notes |
| Notifications | user, createdAt | Retrieve user notifications |
| Files | project, createdAt | Retrieve project files |
| RevokedTokens | tokenHash | Identify revoked tokens |
| RevokedTokens | expiresAt | Automatically expire old records |

## 6. Data Integrity and Security

- Mongoose schemas enforce field validation.
- User email addresses have a unique index.
- Passwords are hashed using bcrypt before storage.
- Password and password-reset fields are excluded from ordinary query results where appropriate.
- Workspace and project access is checked before protected operations.
- Revoked authentication tokens are tracked using token hashes.
- Expired revoked-token records are removed using a MongoDB TTL index.
- File metadata is stored in MongoDB while uploaded file content is stored in Cloudinary.

## 7. Design Considerations

### Embedded Documents

Workspace membership is embedded within workspace documents. This makes retrieving workspace membership information straightforward.

### Referenced Documents

Projects, tasks, comments, notes and files use references to related documents. This keeps independently managed records separate and supports queries across collections.

### Indexing

Indexes support frequently used queries involving ownership, membership, project relationships and creation dates.

### External File Storage

Storing uploaded file content in Cloudinary avoids keeping large file binaries directly in MongoDB.