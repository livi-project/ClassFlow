# ClassFlow

A student productivity and academic task management application.

## Project Overview
Students manage assignments, exams and projects across browser, Electron desktop and Android clients. ClassFlow provides one shared server and database so a task created or changed on one client is synchronised on the others. Goal: keep studies in flow with categories, priorities, status, deadlines, dashboard and progress.

## Prerequisites & Build Tools
Grading environment provides Node.js v24 and Android Studio.
Additional required tool: MySQL Community Server 8.x, running locally on port 3306. Electron is installed by npm as a dev dependency. No other build tools are required for server/Electron.
Android client is in `android_src/` when added by the Android member; it must connect to `http://10.0.2.2:3000/api` from the emulator with cleartext HTTP permitted.

## How to Build & Run
### 1. Database
Install/start MySQL. No manual database creation is needed; the server creates database `classflow` and tables `users` and `tasks` if missing.

### 2. Server and Browser Client
```powershell
cd server_src\classflow-server
copy .env.example .env
```
Edit `.env` and set `DB_PASSWORD` to your local MySQL root password. Do not commit `.env`.
```powershell
npm install
npm start
```
Open browser client at http://127.0.0.1:3000
API base: http://127.0.0.1:3000/api
The browser client source is in `web_src/`. The server also serves the same client from `public/`, so opening http://127.0.0.1:3000 runs it directly.

### 3. Electron Client
Keep server running. In a second terminal:
```powershell
cd electron_src\classflow-electron
npm install
npm start
```
Electron connects to http://127.0.0.1:3000 and provides IPC activity logging to `activity.log`, CSV export, and desktop notifications.

### 4. Android Client
Open the Android Studio project in `android_src/` when present, run on emulator. Android must use `http://10.0.2.2:3000/api` and permit cleartext HTTP (`usesCleartextTraffic` or network security config).

### Test account flow
Register, login, add a task in browser; login with same account in Electron/Android; the same task appears, proving server synchronisation.

## Presentation Video
TODO FOR GROUP: Replace this line with clickable thumbnail linking to YouTube, Google Drive, or Panopto.
Example: [![ClassFlow Presentation](docs/thumbnail.png)](https://youtube.com/your-video)

## Repository Structure
- `docs/SPECIFICATIONS.md` technical specifications and APIs
- `docs/` presentation slides to be added by group
- `server_src/classflow-server/` Node.js/Express + MySQL server and browser client
- `electron_src/classflow-electron/` Electron desktop client
- `web_src/` browser client
- `android_src/` Android client to be added by Android member
