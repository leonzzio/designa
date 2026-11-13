const { contextBridge, ipcRenderer } = require("electron");
 
// ipc for change the window
contextBridge.exposeInMainWorld(`adress`,{

    switch:(newAdress) =>{
        ipcRenderer.send(`adress`,newAdress)
    }

})

// Ipc to save state from weekend and midweek
contextBridge.exposeInMainWorld(`SaveState`,{

    weekend:(state) =>{
        ipcRenderer.send(`SaveState`, {local:"weekendState", data:state})
    },

    midweek:(state) =>{
        ipcRenderer.send(`SaveState`, {local:"midweekState", data:state})
    },

    arrayImg:(images) =>{
        ipcRenderer.send(`SaveState`, {local:"arrayImg", data:images})
    },

})

// faça esse dois apontarem para o mesmo lugar

// ----------------------------

contextBridge.exposeInMainWorld(`search`,{

    preloadWeekendState:()=> ipcRenderer.invoke(`weekend:preload`),

    // weekend
    theme:(index)=>{
        return ipcRenderer.invoke(`search`,{look:"theme", data:index})
    },

    weekendState:()=>{
        return ipcRenderer.invoke(`search`,{look:"weekendState", data:0},true)
    },

    arrayImg:()=>{
        return ipcRenderer.invoke(`search`,{look:"arrayImg", data:0},true)
    },

    pushMonths:()=> ipcRenderer.invoke(`pushMonths`),
    pushWeeks:(month, year, monthKey)=> ipcRenderer.invoke(`pushWeeks`, month, year, monthKey),
    pushContent:(content)=> ipcRenderer.invoke(`pushContent`, content),
    cachedMonths:()=> ipcRenderer.invoke(`months:cached`)
})

// ----------------------------
contextBridge.exposeInMainWorld(`download`,{
    pdf:(valueString)=> ipcRenderer.invoke(`download`, valueString),
    images:()=> ipcRenderer.invoke(`download:images`)
})

contextBridge.exposeInMainWorld(`img`,{
    addimg:()=> ipcRenderer.invoke(`img:add`)
})
