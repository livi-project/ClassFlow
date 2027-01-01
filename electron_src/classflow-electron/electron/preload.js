const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('classflow', {
    logActivity: (message) =>
        ipcRenderer.invoke('log-activity', message),

    exportTasks: (tasks) =>
        ipcRenderer.invoke('export-tasks', tasks),

    showNotification: (title, body) =>
        ipcRenderer.invoke('show-notification', title, body)
});
