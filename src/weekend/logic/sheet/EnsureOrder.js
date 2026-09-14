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

    add(tableRef,tableRef?.closest(`div.a4`),table)
}

// -------------------------------

function add(tableref,sheetRef,table){

    const sheet = sheetRef || alltablesG[0]?.closest(`div.a4`) || Template_Manage(`div.a4`)

    if(!tableref){
        sheet.prepend(table)
        if(!sheet.isConnected) document.getElementById(`papers`).appendChild(sheet);
    } 
    else tableref.after(table)

    verifysheet_Limit(sheet)
}

// -------------------------------
// AXU FUNCTIONS
 
function verifysheet_Limit(sheet){
  
    const stuffs = stuffsOn_sheet(sheet)
    const lastTable = [...sheet.querySelectorAll(`table`)].at(-1)

    const nextSheet = sheet.nextElementSibling || Template_Manage(`div.a4`)

    // true when the limit was exceeded
    if(stuffs.tables.length > (stuffs.img ? 2 : 3)){
        return add(undefined,nextSheet,lastTable)
    }

    const nextTable = nextSheet.querySelector(`table`)
    const next2sheet = nextSheet.nextElementSibling
    if(!next2sheet || !nextTable) return

    // true when the limit was´n exceeded and nextTable exist
    if(stuffs.tables.length > (stuffs.img ? 1 : 2)){
        findRef(next2sheet.querySelector(`table`))
    }

    stuffsOn_sheet(next2sheet)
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

 