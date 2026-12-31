# ClassFlow Android

Kotlin + Jetpack Compose Android client for ClassFlow. It uses the same
Node.js/Express backend and MySQL database as the Browser and Electron apps.

## Run

1. Start the backend: `cd server_src/classflow-server`, then `npm start`
   (on Windows PowerShell use `npm.cmd start`).
2. Open this `ClassFlowAndroid` folder in Android Studio.
3. Let Gradle sync, then run the app on an emulator.

The app connects to `http://10.0.2.2:3000/api`. `10.0.2.2` is the emulator's
address for the computer running the server. Cleartext HTTP is enabled in
`AndroidManifest.xml` for this local connection.

## Features

- Login and register with the existing backend accounts (JWT token)
- Dashboard with total tasks, completed tasks and progress
- Add, edit, delete tasks; mark completed/incomplete
- Category (Assignments/Exams/Projects), priority (Low/Medium/High),
  status (To Do/In Progress/Completed) and deadline
- Search tasks and filter All / Pending / Completed
- Tasks are always loaded from the server, so Browser, Electron and Android
  stay in sync through the shared database
