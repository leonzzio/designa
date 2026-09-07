import { stuffsOn_sheet } from "../state_control/generalState.js"; 
import { Template_Manage } from "../utilities.js";

let alltablesG;
export function findRef(table,alltables){

    if(alltables) alltablesG = alltables
    const cpValue = getCPvalue(table)

    const tableRef = alltablesG.filter(e => {
        const evalue = getCPvalue(e)
        return evalue < cpValue
    }).at(-1)

    if(!tableRef) return dropOn_top(table)
    addAfter(tableRef,table) 
}

// -------------------------------

function dropOn_top(table){

    const highestSheet = alltablesG[0]?.closest(`div.a4`)
    if(!highestSheet) return drop(false,table)

    const firstTable = [...highestSheet.querySelectorAll(`table`)].at(0)
    
    firstTable.before(table)
    verifysheet_Limit(highestSheet)
}

// -------------------------------

function addAfter(tableRef,table){

    const sheet = tableRef.closest(`div.a4`)
    tableRef.after(table)

    const result = verifysheet_Limit(sheet)
    if(!result) return

    const nextSheet = sheet.nextElementSibling
    drop(nextSheet,result)
}

// -------------------------------

function drop(sheet,table){

    const local = sheet || Template_Manage(`div.a4`)
    local.prepend(table)

    if(!sheet) document.getElementById(`papers`).appendChild(local)
} 

// -------------------------------
// AXU FUNCTIONS

function verifysheet_Limit(sheet){

    const stuffs = stuffsOn_sheet(sheet)
    const lastTable = [...sheet.querySelectorAll(`table`)].at(-1)

    if (stuffs.tables.length > (stuffs.img ? 2 : 3)) return lastTable
}

// -------------------------------

function getCPvalue(table){

    const capiton = table.querySelector(`caption`).textContent

    const months = [
        "JANEIRO", "FEVEREIRO", "MARÇO", "ABRIL", "MAIO", "JUNHO",
        "JULHO", "AGOSTO", "SETEMBRO", "OUTUBRO", "NOVEMBRO", "DEZEMBRO"
    ];

    return months.indexOf(capiton)
}

 