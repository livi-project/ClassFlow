CLASSFLOW - MEMBER 2 START HERE
1. Unzip this folder. Copy everything inside ClassFlow into C:\ClassFlow (replace package.json).
2. In C:\ClassFlow copy .env.example, rename copy to .env, put your MySQL root password in DB_PASSWORD.
3. Open VS Code terminal in C:\ClassFlow. Run: npm.cmd install
4. Run backend: npm.cmd start
   You should see: ClassFlow backend running at http://localhost:3000/api
5. Open browser: http://localhost:3000
   Register, login, add a task. That tests backend + MySQL.
6. Keep backend running. Open a SECOND terminal. Run: npm.cmd run electron
   Electron window opens. Login/add task there. Check activity.log is created. That is IPC activity logging.
7. Export CSV button in Electron creates tasks-export.csv.
API base for teammates: http://localhost:3000/api
Auth header: Authorization: Bearer <token>
