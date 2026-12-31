# ClassFlow

Stay focused, Stay on track.

ClassFlow is a cross-platform student productivity and academic task management application.

## Project Overview

ClassFlow helps students organize assignments, exams, and academic projects in one place through a web browser, an Electron desktop application, and an Android application.

All three platforms communicate with a shared Node.js/Express backend and MySQL database, allowing users to access and synchronize their academic tasks across platforms.

## Team Members

- **Member 1:** 李美英 (Lievia Helen)
- **Member 2:** 吳威佑 (Wayne)

## Main Features

- User registration and login
- JWT authentication
- Create, edit, and delete academic tasks
- Task categories, priorities, and status management
- Deadline tracking
- Task completion tracking
- Task search and filtering
- Dashboard and progress tracking
- Cross-platform data synchronization
- CSV task export through Electron
- Electron activity logging
- Desktop notification integration
- Consistent interface using Coiny typography

## Technologies Used

- Frontend: HTML, CSS, JavaScript
- Typography: Google Fonts (Coiny)
- Backend: Node.js and Express.js
- Database: MySQL
- Authentication: JSON Web Token (JWT)
- Desktop: Electron
- Mobile: Kotlin and Jetpack Compose
- Version Control: Git and GitHub

## Prerequisites and Build Tools

- Node.js v24
- npm
- MySQL Community Server 8.x
- Android Studio
- Android Emulator (Medium Phone, API 35)
- Internet connection for installing dependencies

Electron is installed automatically through npm.

VS Code is not required. Terminal on macOS or PowerShell on Windows can be used.

## How to Build and Run

### 1. Database Setup

Install and start MySQL Community Server.

MySQL should be running locally on port 3306.

The server automatically creates the classflow database and the required users and tasks tables if they do not already exist.

### 2. Backend Server and Browser Client

Open a terminal from the root directory of the repository.

```bash
cd server_src/classflow-server
```

Create the environment configuration file.

For macOS:

```bash
cp .env.example .env
```

For Windows PowerShell:

```powershell
Copy-Item .env.example .env
notepad .env
```

Configure the database credentials in .env, including DB_PASSWORD, and set a secure JWT_SECRET.

Do not commit the .env file to GitHub.

Install dependencies and start the server:

```bash
npm install
npm start
```

If npm is blocked in Windows PowerShell, use:

```powershell
npm.cmd install
npm.cmd start
```

Keep the server terminal running.

Browser application:

http://127.0.0.1:3000

Backend API:

http://127.0.0.1:3000/api

The browser client is served from the server's public/ directory.

### 3. Electron Desktop Application

Keep the backend server running.

Open a second terminal from the root directory of the repository:

```bash
cd electron_src/classflow-electron
npm install
npm start
```

Electron connects to:

http://127.0.0.1:3000

Additional desktop features include:

- Activity logging
- CSV task export
- Native desktop notification integration

Desktop notification delivery depends on operating system support and permissions. During local macOS testing, the notification request reached Electron successfully, but native notification delivery failed.

### 4. Android Application

1. Open Android Studio.
2. Open android_src/ClassFlowAndroid/.
3. Select JVM 21 if prompted.
4. Allow Gradle synchronization to finish.
5. Start a Medium Phone emulator with API 35.
6. Build and run the app configuration.

Keep the backend server running.

The Android emulator connects to:

http://10.0.2.2:3000/api

Cleartext HTTP is enabled for local development.

The Android interface uses a bundled Coiny font to maintain visual consistency with the browser and Electron applications.

## System Architecture

ClassFlow follows a client-server architecture.

Browser, Electron, and Android clients communicate with the Node.js and Express backend through REST APIs.

The backend connects to a shared MySQL database for storing user accounts and academic tasks.

JWT authentication protects user information and task-related API endpoints.

## API Summary

- GET /api/health
- POST /api/auth/register
- POST /api/auth/login
- GET /api/auth/profile
- GET /api/tasks
- GET /api/tasks/:id
- POST /api/tasks
- PUT /api/tasks/:id
- DELETE /api/tasks/:id
- GET /api/dashboard
- GET /api/progress

Protected routes require an Authorization Bearer token.

## Application Testing

To test cross-platform synchronization:

1. Start the backend server.
2. Register and log in through the browser.
3. Create a new academic task.
4. Open Electron and log in using the same account.
5. Verify that the same task appears.
6. Open Android and log in using the same account.
7. Edit, complete, or delete a task.
8. Refresh the other clients to verify synchronization.

Browser and Electron task management and synchronization have been successfully tested.

## Troubleshooting

- Database error: Check that MySQL is running on port 3306 and that the .env credentials are correct.
- Missing .env: Copy .env.example and configure the required credentials.
- Port 3000 already in use: Stop the previous server process before restarting.
- Browser or Electron cannot connect: Make sure the backend server is running.
- Android cannot connect: Use 10.0.2.2 instead of 127.0.0.1 inside the emulator.
- Gradle or JVM error: Select JVM 21 and allow Gradle synchronization to finish.
- npm blocked in PowerShell: Use npm.cmd instead of npm.

## Presentation Slides

[View ClassFlow Presentation Slides (PDF)](docs/classflow-presentation-slides.pdf)

## Presentation Video

The presentation video and clickable thumbnail will be added before the final submission.

<!-- Replace this section with:

[![ClassFlow Presentation](docs/thumbnail.png)](VIDEO_URL)

-->

## Repository Structure

```text
ClassFlow/
├── android_src/
│   └── ClassFlowAndroid/
├── docs/
│   ├── SPECIFICATIONS.md
│   └── classflow-presentation-slides.pdf
├── electron_src/
│   └── classflow-electron/
├── server_src/
│   └── classflow-server/
├── web_src/
├── .gitignore
├── README.md
└── repository-url.txt
```

## Technical Documentation

Detailed functional requirements, API endpoints, database structure, authentication, and system architecture are available in:

[ClassFlow Specifications](docs/SPECIFICATIONS.md)

## Project Goal

ClassFlow aims to help students stay organized, manage academic responsibilities, and track their progress through a simple and consistent cross-platform experience.

## Final Desktop Testing

- CSV task export: Passed.
- Activity logging: Passed.
- Browser and Electron synchronization: Passed.
- macOS Intel application packaging: Passed (unsigned local build).
- In-app notification fallback: Passed.
- Native macOS notification delivery: Unsuccessful during local testing.

When the native notification request fails, ClassFlow displays an in-app reminder instead.
