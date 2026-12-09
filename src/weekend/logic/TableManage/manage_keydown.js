import { TablesState_tools } from "./tableState_control.js"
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
    if(!spot?.closest) return

    const content = spot.innerText.trim()

    if(isThemeColumn(spot)){
        if(/^\d+$/.test(content)){
            const themeNumber = Number(content)
            if(themeNumber > 0) return FindTheme(themeNumber,spot)
        }
    }

    TablesState_tools.updateSlot(spot,content)
}

// ---------------------------

export function isThemeColumn(cell){
    const table = cell?.closest?.(`table`)
    if(!table) return false

    const headers = [...table.querySelectorAll(`thead th`)]
    const themeIndex = headers.findIndex(header =>
        header.textContent.trim().toLocaleLowerCase(`pt-BR`) === `tema`
    )

    return themeIndex !== -1 && cell.cellIndex === themeIndex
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
 