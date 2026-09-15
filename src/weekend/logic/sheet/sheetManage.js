import { stuffsOn_sheet } from "../state_control/generalState.js"
import { findRef } from "./EnsureOrder.js"

export function addon_sheet(element){

    const alltables = [...document.querySelectorAll(`table`)]
    const sparks = Findsparks(element)
    if(!sparks) return

    findRef(sparks,alltables)
    focusONtable(sparks)
}
 
// -------------------------------

function Findsparks(element){
 
    // case false element will be a sheet 
    if(element.tagName == "TABLE") return element

    const nextSheet = element?.nextElementSibling
    if(!nextSheet) return

    const spark = nextSheet.querySelector(`table`)
    nextSheet.querySelector(`table`).remove()
    stuffsOn_sheet(nextSheet)

    return spark
}


// it is made to avoid create more than one table for month
export function tableExist(month){

    const alltables = [...document.querySelectorAll(`table`)]
    const exist = alltables.find(e =>{
        return e.querySelector(`caption`). textContent == month
    })

    if(exist) return focusONtable(exist)
    return false
}

// two Timeout to synchronize the animations scrollIntoView and table_emphasis
function focusONtable(table){

    table.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

    setTimeout(() => {
        
        table.classList.add("table_emphasis")
        setTimeout(() => {
            table.classList.remove("table_emphasis")
        }, 400);

    }, 300);

    return true
}

// -------------------------------
