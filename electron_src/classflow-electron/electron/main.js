const { app, BrowserWindow, ipcMain, Notification } = require('electron');
const path = require('path');
const fs = require('fs');

app.setName('ClassFlow');


function createWindow() {
    const win = new BrowserWindow({
        width: 1100,
        height: 750,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false
        }
    });

    win.loadURL('http://127.0.0.1:3000')
        .then(() => {
            console.log('ClassFlow window loaded successfully');
        })
        .catch((error) => {
            console.error('Failed to load ClassFlow:', error);
        });

    win.webContents.openDevTools();
}


// Activity Log
ipcMain.handle('log-activity', async (event, message) => {
    const line = `[${new Date().toISOString()}] ${message}\n`;

    fs.appendFileSync(
        path.join(__dirname, '..', 'activity.log'),
        line
    );

    return { success: true };
});

// Export Tasks to CSV
ipcMain.handle('export-tasks', async (event, tasks) => {
    const csv =
        'id,title,category,priority,status,deadline\n' +
        tasks.map(task => [
            task.id,
            `"${(task.title || '').replaceAll('"', '""')}"`,
            task.category || '',
            task.priority || '',
            task.status || '',
            task.deadline || ''
        ].join(',')).join('\n');

    const file = path.join(__dirname, '..', 'tasks-export.csv');

    fs.writeFileSync(file, csv);

    return { success: true, file };
});


// Desktop Notification
ipcMain.handle('show-notification', async (event, title, body) => {
    console.log('Notification handler called');

    try {
        console.log('Checking notification support...');
        if (!Notification.isSupported()) {
            return {
                success: false,
                message: 'Notifications are not supported.'
            };
        }

        const notification = new Notification({
            title: title,
            body: body,
            silent: false
        });

        notification.on('failed', (error) => {
            console.error('Notification failed:', error);
        });

       notification.show();

console.log('Notification show() executed');

return { success: true };

    } catch (error) {
        console.error('Notification error:', error);

        return {
            success: false,
            message: error.message
        };
    }
});

app.whenReady().then(() => {
    console.log('ClassFlow started');
    console.log('Notification supported:', Notification.isSupported());

    createWindow();
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

