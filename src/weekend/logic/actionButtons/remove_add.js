import { checkTRLimit, stuffsOn_sheet } from "../state_control/generalState.js";
import {TablesState_tools } from "../state_control/tableState_control.js";
 
export function removeclicked(clicked){

 
    if(clicked.tagName ==`TH`){
 
        const table = clicked.closest(`table`)
        const a4 = table.closest(`div.a4`)

        TablesState_tools.DeleteTable(table)
        table.remove() 
        stuffsOn_sheet(a4)
        
        return
    }

    if(clicked.tagName ==`TD`){
 
        const tr = clicked.closest(`tr`)
        tr.style.display = `none`
        TablesState_tools.ChangeDisplay_State(clicked,false)
        checkTRLimit(clicked,`none`)

        return
    }
}
 
// ----------

export function addLine(clicked){
 
    const tr = clicked.closest(`tr`)
    const table = tr?.closest(`table`)
    if(!table) return
 
    const trNone = table.querySelector('tr[style*="display: none"]')
    if(!trNone) return
 
    trNone.style.display = ``;
    checkTRLimit(tr,`table-row`)

    TablesState_tools.ChangeDisplay_State(trNone,true)
}

 
