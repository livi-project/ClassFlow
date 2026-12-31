# ClassFlow

A student productivity and academic task management application.

## Project Overview
Students manage assignments, exams and projects across browser, Electron desktop and Android clients. ClassFlow provides one shared server and database so a task created or changed on one client is synchronised on the others. Goal: keep studies in flow with categories, priorities, status, deadlines, dashboard and progress.

Features: register/login (JWT), add/edit/delete tasks, mark completed/incomplete, category (Assignments/Exams/Projects), priority (Low/Medium/High), status (To Do/In Progress/Completed), deadline, search, All/Pending/Completed filters, dashboard counts and progress.

How it fits together: Browser and Electron connect to `http://127.0.0.1:3000`, the Android emulator connects to `http://10.0.2.2:3000`, and all three use the same Node.js/Express server (port 3000) and MySQL database `classflow` (port 3306, tables `users` and `tasks`). No client keeps a separate local copy of the tasks, so changes sync through the server.

## Prerequisites & Build Tools
- Node.js v24 (provided in the grading environment)
- MySQL Community Server 8.x, installed and running locally on port 3306
- Android Studio with an emulator (Medium Phone, API 35) for the Android client
- Any web browser for the browser client
- Electron is installed automatically by npm as a dev dependency — no separate installer

**VS Code is NOT needed.** Any terminal works: Windows PowerShell is enough for every command below, and Notepad can edit the settings file.

## How to Build & Run (no VS Code needed)
First clone or unzip the project. Open PowerShell (Start menu → type `PowerShell`) and go to the project folder, for example:

```powershell
cd C:\ClassFlow
```

### 1. Database
Install and start MySQL (port 3306). No manual database creation is needed; the server creates the database `classflow` and the tables `users` and `tasks` if they are missing.

### 2. Server and Browser Client
In PowerShell, from the project folder:

```powershell
cd server_src\classflow-server
copy .env.example .env
notepad .env
```

In Notepad, set `DB_PASSWORD` to your local MySQL root password and set a `JWT_SECRET` (any long random text). Save and close Notepad. Do not commit `.env`.

Then, in the same PowerShell window:

```powershell
npm install
npm start
```

On Windows PowerShell, if `npm` is blocked, use `npm.cmd install` and `npm.cmd start` instead.

**Keep this PowerShell window open** — the server runs there. Press `Ctrl+C` in that window when you want to stop the server.

Open the browser client at http://127.0.0.1:3000
API base: http://127.0.0.1:3000/api

The browser client source is in `web_src/`. The server also serves the same client from `public/`, so opening http://127.0.0.1:3000 runs it directly — nothing extra to install.

### 3. Electron Client
Keep the server running. Open a **second** PowerShell window:

```powershell
cd C:\ClassFlow\electron_src\classflow-electron
npm install
npm start
```

(Use `npm.cmd` instead of `npm` if PowerShell blocks it.)

Electron connects to http://127.0.0.1:3000, uses the same account and tasks as the browser, and adds desktop features through Electron IPC: activity logging to `activity.log`, CSV task export, and desktop notifications.

### 4. Android Client
Keep the server running.

1. Open Android Studio and open the project folder `android_src/ClassFlowAndroid`.
2. If Android Studio asks to select a Gradle JVM, choose **Use JVM 21**.
3. Let Gradle sync finish.
4. Run the `app` configuration on a Medium Phone emulator (API 35).
5. The app connects to `http://10.0.2.2:3000/api` — `10.0.2.2` is the emulator's address for the computer running the server. Cleartext HTTP is enabled in `AndroidManifest.xml` for this local connection.

Android features: login/register, dashboard with total/completed/progress, add/edit/delete tasks, mark completed/incomplete, category/priority/status/deadline, and search with All / Pending / Completed filters. Tasks are always loaded from the server, so Android stays in sync with browser and Electron.

### Test account flow (demo)
1. Start the server (step 2) and open http://127.0.0.1:3000.
2. Register, login, and add a task in the browser.
3. Start Electron (step 3) and login with the same account — the same task appears.
4. Run Android (step 4) and login with the same account — the same task appears.
5. Edit, complete or delete the task on any one client, then refresh the others to see the change. This proves server synchronisation.

### API summary
Base `http://127.0.0.1:3000/api` (Android emulator: `http://10.0.2.2:3000/api`). Responses use `{ success, message, data }`. Protected routes need the header `Authorization: Bearer <token>` with the JWT from login.

- `GET /api/health`
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/profile`
- `GET /api/tasks`, `GET /api/tasks/:id`, `POST /api/tasks`, `PUT /api/tasks/:id`, `DELETE /api/tasks/:id`
- `GET /api/dashboard`, `GET /api/progress`

See `docs/SPECIFICATIONS.md` for details.

## Troubleshooting
- **Server will not start / database error:** check MySQL is installed and running on port 3306, and that `.env` exists in `server_src\classflow-server` with the correct `DB_PASSWORD` (edit it with `notepad .env`).
- **`.env` missing:** in the server folder run `copy .env.example .env`, then edit it in Notepad and save.
- **Port 3000 already in use:** another copy of the server is still running. Go to its PowerShell window, press `Ctrl+C` to stop it, then start again.
- **Browser page does not load:** make sure the server PowerShell window is still open and running, and open exactly http://127.0.0.1:3000.
- **Android cannot connect:** make sure the server is still running on the computer; from the emulator the app must use `10.0.2.2`, not `127.0.0.1`.
- **Gradle / JVM error in Android Studio:** choose **Use JVM 21** when asked, and let Gradle sync finish before running the app.
- **`npm` blocked in PowerShell:** use `npm.cmd` instead of `npm` (for example `npm.cmd install`, `npm.cmd start`).

## Presentation Video
TODO FOR GROUP: upload the presentation video, save a thumbnail as `docs/thumbnail.png`, and replace this section with a clickable thumbnail linking to the real video (YouTube, Google Drive, or Panopto), in this format:

`[![ClassFlow Presentation](docs/thumbnail.png)](REAL_VIDEO_LINK_HERE)`

## Repository Structure
- `README.md` this file
- `docs/SPECIFICATIONS.md` technical specifications and APIs
- `docs/classflow-presentation-slides.pptx` presentation slides
- `server_src/classflow-server/` Node.js/Express + MySQL server and browser client
- `electron_src/classflow-electron/` Electron desktop client
- `web_src/` browser client
- `android_src/ClassFlowAndroid/` Android client (Kotlin + Jetpack Compose)
