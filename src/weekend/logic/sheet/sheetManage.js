import { Template_Manage } from "../utilities.js"

export function addon_sheet(table){

    const sheet = setSheet()
    sheet.appendChild(table)

    document.getElementById(`papers`).appendChild(sheet)
    focusONtable(table)
}

// sheetSpace looks for a spreadsheet that can accommodate more than one table.
// 2 is the default limit when sheet was img
// 3 when sheet dont have an img
function setSheet(){
  
    const sheets = [...document.querySelectorAll(`div.a4`)]
    const sheetSpace = sheets?.find(e => {
        return e.querySelectorAll('table').length == 1
    }) 

    if(!sheetSpace) return Template_Manage(`div.a4`)
    return sheetSpace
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
 