# ER Diagram

User
 │
 └── Workspace
      │
      ├── Projects
      │     ├── Tasks
      │     │     ├── Comments
      │     │     └── Files
      │     │
      │     └── Notes
      │
      └── Notifications



Relationships:

User → Workspace (1:N)

Workspace → Project (1:N)

Project → Task (1:N)

Task → Comment (1:N)

Task → File (1:N)

Project → Note (1:N)

User → Notification (1:N)      