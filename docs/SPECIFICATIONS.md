# ClassFlow Specifications

## Functional Requirements
- Register, login, profile with JWT Bearer token.
- Task CRUD: create, list, get one, update, delete. Users only access their own tasks via `user_id`.
- Task fields: id, user_id, title, description, category (Assignments/Exams/Projects), priority (High/Medium/Low), status (To Do/In Progress/Completed), deadline YYYY-MM-DD or null, created_at, updated_at.
- Dashboard counts and progress.
- Browser client served by server at 127.0.0.1:3000.
- Electron client connects 127.0.0.1:3000, IPC channels `log-activity`, `export-tasks`, `show-notification`, preload context isolation.
- Android client connects 10.0.2.2:3000 from emulator, cleartext HTTP.
- Synchronisation: all clients use same server/database, changes visible after refresh/login on other clients.

## APIs
Base `http://127.0.0.1:3000/api` (Android emulator `http://10.0.2.2:3000/api`)
Responses `{success, message, data}`. Protected routes header `Authorization: Bearer <token>`.
- GET /health
- POST /auth/register {name,email,password}
- POST /auth/login {email,password} returns token,user
- GET /auth/profile
- GET /tasks
- GET /tasks/:id
- POST /tasks {title,description,category,priority,status,deadline}
- PUT /tasks/:id
- DELETE /tasks/:id
- GET /dashboard
- GET /progress

## Database
MySQL database `classflow`, tables `users`, `tasks`, foreign key tasks.user_id -> users.id ON DELETE CASCADE. Server creates database/tables if missing. `.env` contains DB_HOST, DB_USER, DB_PASSWORD, DB_NAME, PORT, JWT_SECRET and must not be committed.
