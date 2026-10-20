import { stuffsOn_sheet } from "../state_control/generalState.js"; 
import { Template_Manage } from "../utilities.js";

export function findRef(table,alltables){

    const papers = document.querySelector(`section#papers`)
    if(!papers || !table) return

    const sheet = table.closest(`div.a4`)
        || alltables?.[0]?.closest(`div.a4`)
        || papers.querySelector(`div.a4`)
        || Template_Manage(`div.a4`)

    add(sheet,table)
}

// -------------------------------

function add(sheet,table){

    const papers = document.querySelector(`section#papers`)
    if(!sheet.isConnected) papers.appendChild(sheet)

    const sheetImg = sheet.querySelector(`div.sheetImg`)
    sheetImg ? sheetImg.after(table) : sheet.prepend(table)

    verifysheet_Limit(papers,table)
}

// -------------------------------
// AUX FUNCTIONS

let verifyingSheetLimit = false;
function verifysheet_Limit(papers, table){

    if(verifyingSheetLimit) return

    verifyingSheetLimit = true

    try {
        const tables = [...papers.querySelectorAll(`table`)]
        if(!tables.includes(table)) tables.push(table)

        const originalOrder = new Map(tables.map((item,index) => [item,index]))
        tables.sort((first,second) => {
            const firstMonth = getCPvalue(first)
            const secondMonth = getCPvalue(second)
            const firstOrder = firstMonth < 0 ? 12 : firstMonth
            const secondOrder = secondMonth < 0 ? 12 : secondMonth

            return firstOrder - secondOrder
                || originalOrder.get(first) - originalOrder.get(second)
        })

        let sheets = [...papers.querySelectorAll(`div.a4`)]
        if(sheets.length === 0){
            const sheet = Template_Manage(`div.a4`)
            papers.appendChild(sheet)
            sheets = [sheet]
        }

        let tableIndex = 0
        let sheetIndex = 0

        while(tableIndex < tables.length){
            let sheet = sheets[sheetIndex]
            if(!sheet){
                sheet = Template_Manage(`div.a4`)
                papers.appendChild(sheet)
                sheets.push(sheet)
            }

            const limit = sheet.querySelector(`div.sheetImg`) ? 2 : 3
            const lastTableIndex = Math.min(tableIndex + limit, tables.length)
            let previousTable

            while(tableIndex < lastTableIndex){
                const currentTable = tables[tableIndex]

                if(previousTable) previousTable.after(currentTable)
                else {
                    const sheetImg = sheet.querySelector(`div.sheetImg`)
                    sheetImg ? sheetImg.after(currentTable) : sheet.prepend(currentTable)
                }

                previousTable = currentTable
                tableIndex++
            }

            sheetIndex++
        }

        for(const sheet of sheets){
            if(!sheet.querySelector(`table`)) stuffsOn_sheet(sheet)
        }
    } finally {
        verifyingSheetLimit = false
    }
}
function getCPvalue(table){

    const capiton = table.querySelector(`caption`).textContent

    const months = [
        "JANEIRO", "FEVEREIRO", "MAR\u00C7O", "ABRIL", "MAIO", "JUNHO",
        "JULHO", "AGOSTO", "SETEMBRO", "OUTUBRO", "NOVEMBRO", "DEZEMBRO"
    ];

    return months.indexOf(capiton)
}
