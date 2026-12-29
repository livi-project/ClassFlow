const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('classflow',{logActivity:m=>ipcRenderer.invoke('log-activity',m),exportTasks:t=>ipcRenderer.invoke('export-tasks',t),showNotification:(t,b)=>ipcRenderer.invoke('show-notification',t,b)});
