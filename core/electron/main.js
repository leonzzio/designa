import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'path';

function createWindow(){

    const win = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences:{
        nodeIntegration: false,
        contextIsolation: true,
        preload: path.join(import.meta.dirname,'./preload.js'),
    }
    }); 

    win.loadFile('src/menu/interface/menu.html');
}

app.whenReady().then(createWindow);  

// Talvez o ideal seja ter um arquivo dedicado a handles
// mas aparentemente vai ser necessario registrar os handle na inicialização
// pesquisa o que isso significa, pq precisa, e como fazer.
 