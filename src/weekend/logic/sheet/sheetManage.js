import { Template_Manage } from "../utilities.js"
import { findRef } from "./EnsureOrder.js"

export function addon_sheet(table){

    const alltables = [...document.querySelectorAll(`table`)]
    findRef(table,alltables)
    
}
 

// -------------------------------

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
 