const { contextBridge, ipcRenderer } = require("electron");
 
// ipc for change the window
contextBridge.exposeInMainWorld(`adress`,{

    switch:(newAdress) =>{
        ipcRenderer.send(`adress`,newAdress)
    }

})

// Ipc to save state from weekend and midweek
contextBridge.exposeInMainWorld(`Save`,{

    weekend:(state) =>{
        ipcRenderer.send(`save`, {local:"weekendState", data:state})
    },

    midweek:(state) =>{
        ipcRenderer.send(`save`, {local:"midweekState", data:state})
    },


})

// ----------------------------

contextBridge.exposeInMainWorld(`search`,{

    // weekend
    theme:(index)=>{
        return ipcRenderer.invoke(`search`,{look:"theme", data:index})
    }
})
