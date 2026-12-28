const { app, BrowserWindow } = require('electron');
const path = require('node:path');

function pencere() {
  const w = new BrowserWindow({ width: 720, height: 480, autoHideMenuBar: true });
  w.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  w.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
}

app.whenReady().then(() => {
  pencere();
  app.on('activate', () => {
    if (!BrowserWindow.getAllWindows().length) pencere();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
