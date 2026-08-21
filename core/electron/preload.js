import { contextBridge,ipcRenderer } from "electron";

// ipc for change the window
contextBridge.exposeInMainWorld(`adress`,{

    switch:(newAdress) =>{
        ipcRenderer.send(`adress`,newAdress)
    }

})