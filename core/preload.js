import { contextBridge,ipcRenderer } from "electron";

// ipc for change the window
contextBridge.exposeInMainWorld(`adress`,{

    switch:(newAdress) =>{
        ipcRenderer.send(`adress`,newAdress)
    }

})

// Ipc to save state from weekend and midweek
contextBridge.exposeInMainWorld(`save`,{

    weekend:(state) =>{
        ipcRenderer.send(`save`,`weekendState`,state)
    },

    midweek:(state) =>{
        ipcRenderer.send(`save`,`midweekState`,state)
    },

})

contextBridge.executeInMainWorld(`fetch`,{

    theme:(index)=>{
        ipcRenderer.invoke(`fetch`,index)
    }
    
})