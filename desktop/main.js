const {app,BrowserWindow,ipcMain,Notification}=require('electron');
let win;
app.whenReady().then(()=>{
  win=new BrowserWindow({width:1000,height:780,backgroundColor:'#1b1b1d',autoHideMenuBar:true,
    webPreferences:{nodeIntegration:true,contextIsolation:false}});
  win.loadFile('index.html');
});
// When a friend calls: pop the window to the front, flash the taskbar, show a notification
ipcMain.on('ring',(e,name)=>{
  if(!win)return;
  if(win.isMinimized())win.restore();
  win.show();win.setAlwaysOnTop(true);win.focus();win.flashFrame(true);
  try{new Notification({title:'📞 '+name+' is calling you',body:'Pick how to answer'}).show()}catch(e){}
  setTimeout(()=>win&&win.setAlwaysOnTop(false),1500);
});
ipcMain.on('stopring',()=>win&&win.flashFrame(false));
app.on('window-all-closed',()=>app.quit());
