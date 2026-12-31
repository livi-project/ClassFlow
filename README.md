# ClassFlow

Stay focused, Stay on track.

ClassFlow is a cross-platform student productivity and academic task management application.

## Project Overview

ClassFlow helps students organize assignments, exams, and academic projects in one place. The application is available through a web browser, an Electron desktop application, and an Android application.

All three platforms communicate with a shared backend and MySQL database, allowing users to access and synchronize their academic tasks across different devices.

## Team Members

- **Member 1:** 李美英 (Lievia Helen)
- **Member 2:** 吳威佑 (Wayne)

## Main Features

- User registration and login
- Secure authentication using JWT
- Create, edit, and delete academic tasks
- Task categories and priority management
- Deadline tracking
- Task completion tracking
- Task search and filtering
- Dashboard and progress tracking
- Cross-platform data synchronization
- CSV task export through Electron
- Electron activity logging
- Desktop notification integration
- Consistent and user-friendly interface

## Technologies Used

- Frontend: HTML, CSS, JavaScript
- Typography: Google Fonts (Coiny)
- Backend: Node.js and Express.js
- Database: MySQL
- Authentication: JSON Web Token (JWT)
- Desktop: Electron
- Mobile: Kotlin and Android Studio
- Version Control: Git and GitHub

## Prerequisites and Build Tools

- Node.js v24
- npm
- MySQL Community Server 8.x
- Android Studio
- Android Emulator
- Internet connection for installing dependencies and loading Google Fonts

Electron is installed automatically through npm.

## How to Build and Run

### 1. Database Setup

Install and start MySQL Community Server.

The server automatically creates the `classflow` database and the required `users` and `tasks` tables if they do not already exist.

MySQL should be running locally on port 3306.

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
```

Open `.env` and configure the database credentials, including `DB_PASSWORD`, according to your local MySQL configuration.

Do not commit the `.env` file to GitHub.

Install dependencies and start the server:

```bash
npm install
npm start
```

Browser application:

http://127.0.0.1:3000

Backend API:

http://127.0.0.1:3000/api

The browser client is served from the server's `public/` directory.

### 3. Electron Desktop Application

Keep the backend server running.

Open a second terminal from the root directory of the repository:

```bash
cd electron_src/classflow-electron
npm install
npm start
```

The Electron application connects to the backend server at:

http://127.0.0.1:3000

Electron provides additional desktop functionality, including:

- Activity logging
- CSV task export
- Native desktop notification integration

Desktop notification delivery depends on operating system support and permissions. During local macOS testing, the notification request reached Electron successfully, but native notification delivery failed.

### 4. Android Application

1. Open Android Studio.
2. Open the project located in `android_src/ClassFlowAndroid/`.
3. Allow Gradle to synchronize the project.
4. Start an Android emulator.
5. Build and run the application.

Keep the backend server running while using the Android application.

The Android emulator connects to the backend using:

http://10.0.2.2:3000/api

Cleartext HTTP must be permitted in the Android application configuration for local development.

## System Architecture

ClassFlow follows a client-server architecture.

The Browser, Electron, and Android clients communicate with the Node.js and Express backend through REST APIs. The backend connects to a shared MySQL database for storing user accounts and academic tasks.

JWT authentication is used to protect user information and task-related API endpoints.

## Application Testing

To test cross-platform synchronization:

1. Register a new account.
2. Log in through the browser.
3. Create a new academic task.
4. Log in to another client using the same account.
5. Verify that the task appears.
6. Update or complete the task.
7. Refresh the other client and verify that the changes appear.

Browser and Electron task management and synchronization have been successfully tested.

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
│   └── SPECIFICATIONS.md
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