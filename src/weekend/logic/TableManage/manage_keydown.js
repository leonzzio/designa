import { TablesState_tools } from "../state_control/tableState_control.js"
import { FindTheme } from "./injectTheme.js"

export function handleKeydown(value,spot){
  
    switch(value){

        case "focusOut":
            handleValue(spot)
        break

        case "ArrowUp":
            Arrow(spot,"ArrowUp")
        break

        case "ArrowDown":
            Arrow(spot,"ArrowDown")
        break
    }
}

// ---------------------------

function handleValue(spot){
 
    const content = spot.innerText
    if(Number(content)) return FindTheme(Number(content),spot)
    TablesState_tools.updateSlot(spot,content)      
}

// ---------------------------

function Arrow(cell,way){

    const tr = cell.parentElement
    const Cellindex = cell.cellIndex
 
    let moveto;
    if(way == "ArrowDown")moveto = tr.nextElementSibling
    else  moveto = tr.previousElementSibling 

    if(!moveto) return  
    const newPosition = moveto.querySelectorAll(`td`)[Cellindex]
    newPosition.focus()

}
 