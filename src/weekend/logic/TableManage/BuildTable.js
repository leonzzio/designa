import { TablesState_tools } from "./tableState_control.js"
import { Template_Manage } from "../utilities.js"

export function buildTable(monthName,dates){
 
    const table = Template_Manage(`table`)

    table.querySelector(`caption`).textContent = monthName
    addLines(table,dates)
    addDates(table,dates)

    TablesState_tools.CreatSlot(monthName,dates)
    return table
}

function addLines(table,dates){
 
    const tbody = table.querySelector(`tbody`)

    for(let e = 1; e < dates.length; e++){
        tbody.appendChild(creatLines())
    }  
}

function creatLines(){

    const tr = document.createElement(`tr`)

    for(let e = 0; e < 3; e++){
    
        const td = document.createElement(`td`)
        td.contentEditable = true;
        td.spellcheck = false;
        tr.appendChild(td)
    }
    return tr
}
 
function addDates(table,dates){

    const Trs = table.querySelectorAll(`tbody tr`)

    Trs.forEach((tr,i) => {
    
        const td = tr.querySelector(`td`)
        td.textContent = dates[i]

    });
}