import { app, BrowserWindow, ipcMain, dialog } from 'electron';
import { pathToFileURL } from 'node:url';
import path from 'path'
import { dbManage } from '../DB/DB_manage.js';

let win;
function createWindow(){

    win = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences:{
        nodeIntegration: false,
        contextIsolation: true,
        preload: path.join(import.meta.dirname,'preload.js')
    }
    }); 

    win.loadFile('src/menu/interface/menu.html');
}

// Used to change adress
ipcMain.on(`adress`, async (event,local)=>{
    win.loadFile(`src/weekend/interface/${local}.html`)
})

ipcMain.handle(`search`, (event,request,read)=>{
    return dbManage(request.look,request.data,read)
})

ipcMain.on(`SaveState`, (event,state)=>{
    return dbManage(state.local,state.data)
})


ipcMain.handle(`img:add`, async () => {

    const result = await dialog.showOpenDialog(win, {
        title: `Selecionar imagem`,
        properties: [`openFile`],
        filters: [{
            name: `Imagens`,
            extensions: [`png`, `jpg`, `jpeg`, `gif`, `webp`, `bmp`, `avif`]
        }]
    })

    if (result.canceled || result.filePaths.length === 0) return null
    return pathToFileURL(result.filePaths[0]).href
})

app.whenReady().then(createWindow);

