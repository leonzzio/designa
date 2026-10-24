import { addon_sheet } from "../sheet/sheetManage.js";
import { checkTRLimit, stuffsOn_sheet } from "../state_control/generalState.js";
import {TablesState_tools } from "../TableManage/tableState_control.js";

// Function to remove the cliclek line or the table
export function removeclicked(clicked){

    if(clicked.tagName ==`TH`){

        const table = clicked.closest(`table`)
        const a4 = table.closest(`div.a4`)

        TablesState_tools.DeleteTable(table)
        table.remove()

        if(stuffsOn_sheet(a4)) addon_sheet(a4)
        return
    }

    if(clicked.tagName ==`TD`){

        const tr = clicked.closest(`tr`)
        tr.cells[1].textContent = " "
        tr.cells[2].textContent = " "
        tr.style.display = `none`

        TablesState_tools.ChangeDisplay_State(clicked,false)
        checkTRLimit(clicked,`none`)
        return
    }
}

// ----------
// Function add one more line on the table while respect the limit
export function addLine(clicked){

    const tr = clicked.closest(`tr`)
    const table = tr?.closest(`table`)
    if(!table) return

    const trNone = [...table.querySelectorAll(`tbody tr`)].find(row => getComputedStyle(row).display === `none`)
    if(!trNone) return

    trNone.style.display = ``;
    checkTRLimit(tr,`table-row`)

    TablesState_tools.ChangeDisplay_State(trNone,true)
}

// ----------
export async function exportDocument(format = `pdf`) {
    try {
        if (format === `img`) return await window.download.images()

        const tables = document.querySelectorAll(`#papers > .a4 table`)
        const firstCaption = tables[0]?.querySelector(`caption`)?.textContent.trim()
        const lastCaption = tables[tables.length - 1]?.querySelector(`caption`)?.textContent.trim()
        const valueString = !firstCaption || !lastCaption
            ? `Designações`
            : tables.length === 1
                ? `Designação de ${firstCaption}`
                : `Designações de ${firstCaption} - ${lastCaption}`

        return await window.download.pdf(valueString)
    } catch (error) {
        console.error(`Failed to export document as ${format}`, error)
        window.alert(`Não foi possível exportar o documento como ${format.toUpperCase()}. Consulte o console para detalhes.`)
    }
}
// Change sheet scale
let currentScale = 1;
export function scale(value){

    const main = document.querySelector(`main`)

    const op = value == "+"? 1 : -1
    const newScale = Math.round((currentScale + (op * 0.1)) * 10) / 10

    // define the max and min value
    if(newScale > 1.3 || newScale < 0.8) return
    currentScale = newScale

    main.style.setProperty("--scale", newScale)

}