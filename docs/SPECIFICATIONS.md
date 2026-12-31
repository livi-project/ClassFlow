# ClassFlow – Technical Specifications

## 1. Project Overview

ClassFlow is a cross-platform student productivity and academic task management application designed to help students organize academic responsibilities, manage deadlines, and monitor their progress.

The application consists of three client platforms connected to a shared backend and database:

- Web Browser Application
- Electron Desktop Application
- Android Mobile Application

## 2. Functional Requirements

### 2.1 User Authentication

- User registration
- User login
- User profile retrieval
- Password hashing using bcrypt
- JWT-based authentication
- Authentication token validity of seven days
- User-specific access to academic tasks

### 2.2 Task Management

Users can:

- Create new tasks
- View existing tasks
- Edit task information
- Delete tasks
- Mark tasks as completed
- Search and filter tasks
- Assign task categories
- Set task priorities
- Set academic deadlines

### 2.3 Task Categories

- Assignments
- Exams
- Projects

### 2.4 Task Priorities

- High
- Medium
- Low

The default priority is Medium.

### 2.5 Task Status

- To Do
- In Progress
- Completed

The default status is To Do.

### 2.6 Dashboard and Progress Tracking

The dashboard provides:

- Total number of tasks
- Completed tasks
- Pending tasks
- Tasks in progress
- High-priority unfinished tasks
- Overall completion percentage

The completion percentage is calculated as:

Progress (%) = (Completed Tasks / Total Tasks) × 100

When no tasks exist, the progress percentage is zero.

## 3. System Architecture

ClassFlow follows a client-server architecture.

```text
Web Browser ──────┐
                  │
Electron Desktop ─┼── REST API ── Node.js / Express ── MySQL
                  │
Android Mobile ───┘
```

All clients communicate with the same backend through REST APIs. The backend manages authentication, task operations, dashboard statistics, and database communication.

## 4. Technology Stack

| Component | Technology |
|---|---|
| Web Frontend | HTML, CSS, JavaScript |
| Typography | Google Fonts – Coiny |
| Desktop Application | Electron |
| Mobile Application | Kotlin and Android Studio |
| Backend | Node.js and Express.js |
| Database | MySQL |
| Authentication | JSON Web Token (JWT) |
| Password Hashing | bcrypt |
| API Communication | REST API and JSON |
| Version Control | Git and GitHub |

## 5. API Specifications

### 5.1 Base URLs

Web and Electron:

`http://127.0.0.1:3000/api`

Android Emulator:

`http://10.0.2.2:3000/api`

### 5.2 API Response Format

```json
{
  "success": true,
  "message": "Success",
  "data": {}
}
```

Protected endpoints require the following authorization header:

```text
Authorization: Bearer <token>
```

### 5.3 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /health | Check server status |
| POST | /auth/register | Register a new user |
| POST | /auth/login | Authenticate a user |
| GET | /auth/profile | Retrieve user profile |
| GET | /tasks | Retrieve all user tasks |
| GET | /tasks/:id | Retrieve a specific task |
| POST | /tasks | Create a new task |
| PUT | /tasks/:id | Update an existing task |
| DELETE | /tasks/:id | Delete a task |
| GET | /dashboard | Retrieve dashboard statistics |
| GET | /progress | Retrieve task completion progress |

## 6. Database Design

Database name: `classflow` (default configuration).

The database and required tables are automatically created when the backend starts, provided that the configured database account has the required permissions.

### 6.1 Users Table

| Field | Data Type | Description |
|---|---|---|
| id | INT | Primary key, auto-increment |
| name | VARCHAR(100) | User name |
| email | VARCHAR(150) | Unique email address |
| password | VARCHAR(255) | Hashed password |
| created_at | TIMESTAMP | Account creation time |

### 6.2 Tasks Table

| Field | Data Type | Description |
|---|---|---|
| id | INT | Primary key, auto-increment |
| user_id | INT | Foreign key referencing users |
| title | VARCHAR(200) | Task title |
| description | TEXT | Task description |
| category | ENUM | Assignments, Exams, Projects |
| priority | ENUM | High, Medium, Low |
| status | ENUM | To Do, In Progress, Completed |
| deadline | DATE | Optional task deadline |
| created_at | TIMESTAMP | Task creation time |
| updated_at | TIMESTAMP | Last modification time |

### 6.3 Database Relationship

One user can have multiple tasks.

The relationship between users and tasks is implemented through `tasks.user_id`, which references `users.id`.

Deleting a user record from the database automatically deletes its associated tasks through ON DELETE CASCADE.

## 7. Authentication and Security

ClassFlow uses bcrypt to hash user passwords before storing them in the database.

After successful authentication, the backend generates a JWT token with a validity period of seven days.

Protected API endpoints verify the token before processing requests.

Task operations use the authenticated user's ID to restrict access to their own tasks.

Database credentials and JWT secrets are stored in environment variables.

The `.env` file must not be committed to the public GitHub repository.

## 8. Electron Desktop Integration

The Electron application uses Inter-Process Communication (IPC) through a preload script with context isolation enabled and Node.js integration disabled in the renderer.

### 8.1 Activity Logging

IPC channel: `log-activity`

Records application activities with timestamps in `activity.log`.

### 8.2 CSV Export

IPC channel: `export-tasks`

Exports task information into `tasks-export.csv`.

### 8.3 Desktop Notifications

IPC channel: `show-notification`

Requests native desktop notifications through the Electron Notification API.

Notification delivery depends on operating system support and permissions.

During local macOS testing, the notification handler was successfully triggered, but native notification delivery failed.

## 9. Android Integration

The Android application communicates with the shared backend through REST APIs.

The Android emulator accesses the host computer's backend through `10.0.2.2:3000`.

Cleartext HTTP must be permitted for local development.

## 10. Cross-Platform Data Synchronization

All client applications communicate with the same backend and MySQL database.

When a task is created, updated, completed, or deleted, the changes are stored in the database.

Other clients retrieve the updated information through API requests after refreshing or logging in.

## 11. User Interface Design

ClassFlow uses a consistent visual identity across its web and desktop applications.

The interface includes:

- ClassFlow branding
- Coiny typography
- Academic task dashboard
- Task input controls
- Search and filtering controls
- Priority indicators
- Deadline information
- Star-based task completion controls
- Progress tracking

## 12. Testing and Validation

The following functions were successfully tested in the Web and Electron applications:

- User login
- Task creation
- Task editing
- Task deletion
- Task completion
- Task search
- Task filtering
- Deadline and priority management
- Data persistence
- Web and Electron data synchronization

Native desktop notification delivery remains unresolved in the local macOS testing environment.

Android testing is handled separately by the Android development team member.

## 13. Environment Configuration

The backend uses the following environment variables:

- DB_HOST
- DB_USER
- DB_PASSWORD
- DB_NAME
- PORT
- JWT_SECRET

An `.env.example` file is provided as a configuration template.

The default backend server port is 3000.

## 14. Project Objective

ClassFlow aims to improve student productivity by providing an organized, accessible, and consistent academic task management experience across multiple platforms.
## Desktop Notification Fallback

ClassFlow attempts to display native desktop notifications through Electron IPC. If the notification request fails, an in-app reminder is displayed instead.

CSV export, activity logging, and the in-app notification fallback were successfully verified during local testing. Native macOS notification delivery remains a known limitation.
