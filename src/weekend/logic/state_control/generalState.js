 
import { removeclicked } from "../actionButtons/buttonActions.js"
import { addon_sheet } from "../sheet/sheetManage.js"
import { TablesState_tools } from "../TableManage/tableState_control.js"
 
//------------------------------------
// Table -----------------------------
//------------------------------------

export function missingTR(){
    return [...document.querySelectorAll(`#papers table`)].filter(table =>
        [...table.querySelectorAll(`tbody tr`)].some(row => getComputedStyle(row).display === `none`)
    )
}

// Visibility is the tr that has display none when a row was removed.
export function checkTRLimit(tr,display){
    const table = tr.closest(`table`)
    if(!table) return

    const rows = [...table.querySelectorAll(`tbody tr`)]
    const hasHiddenRows = rows.some(row => getComputedStyle(row).display === `none`)

    if(display === `none`){
        const hasVisibleRows = rows.some(row => getComputedStyle(row).display !== `none`)
        if(!hasVisibleRows) removeclicked(table.querySelector(`th`))
        return
    }

    if(display === `table-row` && !hasHiddenRows) table.classList.remove(`addLine`)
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