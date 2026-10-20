 
import { removeclicked } from "../actionButtons/buttonActions.js"
import { addon_sheet } from "../sheet/sheetManage.js"
import { TablesState_tools } from "../TableManage/tableState_control.js"
 
//------------------------------------
// Table -----------------------------
//------------------------------------

export function missingTR(){

    const missingTR = []
    const tables = document.querySelectorAll(`table`)

    for(let table of tables){
        const trs = [...table.querySelectorAll(`tr`)]
        const Line = trs.find(e => e.style.display == `none`)
        if(Line) missingTR.push(table) ; continue
    }

    return missingTR
}

// Visibility is the tr that have´n the display searching for
export function checkTRLimit(tr,display){
   
    const table = tr.closest(`table`)
    const trs = [...table.querySelectorAll(`tbody tr`)]
    const visibility = trs.find(e => getComputedStyle(e).display != display)
 
    if(display == `none` && !visibility) return removeclicked(table.querySelector(`th`))
    if(!visibility) table.classList.remove(`addLine`)
        
}

//------------------------------------
// Sheet -----------------------------
//------------------------------------

export function RemoveSheet(Sheet,amount){
    const tables = amount || Sheet.querySelectorAll(`table`)
    tables.forEach(table => TablesState_tools.DeleteTable(table))
    Sheet.remove()
    TablesState_tools.saveOnDB()
}

export function stuffsOn_sheet(Sheet){
 
    if(!Sheet) return

    const tables = Sheet.querySelectorAll(`table`)
    const img = Sheet.querySelector(`div.sheetImg`)
    if(tables.length == 0 && !img) return RemoveSheet(Sheet,[])
    return {
        img,
        tables
    }
}

export function addImg(){

    // precisa ser pelo electron men....
    
}