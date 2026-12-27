const {app,BrowserWindow,ipcMain,Notification}=require('electron');const path=require('path'),fs=require('fs');
function createWindow(){const win=new BrowserWindow({width:1100,height:750,webPreferences:{preload:path.join(__dirname,'preload.js'),contextIsolation:true,nodeIntegration:false}});win.loadURL('http://localhost:3000');}
ipcMain.handle('log-activity',async(event,message)=>{const line=`[${new Date().toISOString()}] ${message}\n`;fs.appendFileSync(path.join(__dirname,'..','activity.log'),line);return{success:true};});
ipcMain.handle('export-tasks',async(event,tasks)=>{const csv='id,title,category,priority,status,deadline\n'+tasks.map(t=>[t.id,`"${(t.title||'').replaceAll('"','""')}"`,t.category,t.priority,t.status,t.deadline||''].join(',')).join('\n');const file=path.join(__dirname,'..','tasks-export.csv');fs.writeFileSync(file,csv);return{success:true,file};});
ipcMain.handle('show-notification',async(event,title,body)=>{new Notification({title,body}).show();return{success:true};});
app.whenReady().then(createWindow);app.on('window-all-closed',()=>{if(process.platform!=='darwin')app.quit()});
