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
        return ipcRenderer.invoke(`SaveState`, {local:"weekendState", data:state})
    },

    midweek:(state, updateExisting = false) =>{
        return ipcRenderer.invoke(`SaveState`, {local:"midweekState", data:state, updateExisting})
    },

    noMeeting:(date, position) => ipcRenderer.invoke(`midweek:no-meeting`, date, position),

    arrayImg:(images) =>{
        return ipcRenderer.invoke(`SaveState`, {local:"arrayImg", data:images})
    },

    names:(names) =>{
        return ipcRenderer.invoke(`SaveState`, {local:"names", data:names})
    },

})

contextBridge.exposeInMainWorld(`Remove`, data =>
    ipcRenderer.invoke(`RemoveFromstate`, data)
)

contextBridge.exposeInMainWorld(`RemoveNoMeeting`, date =>
    ipcRenderer.invoke(`midweek:no-meeting-remove`, date)
)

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

    midweek:()=>{
        return ipcRenderer.invoke(`search`,{look:"midweekState", data:0},true)
    },

    arrayImg:()=>{
        return ipcRenderer.invoke(`search`,{look:"arrayImg", data:0},true)
    },

    names:()=>{
        return ipcRenderer.invoke(`search`,{look:"names", data:0},true)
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
