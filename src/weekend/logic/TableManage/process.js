import { addon_sheet, tableExist } from "../sheet/sheetManage.js"
import { AdvanceMonth } from "../utilities.js"
import { buildTable } from "./BuildTable.js"

export function processDatas(month,day){

    const year = new Date().getFullYear()
    const monthName = Takemonth_Name(year,month)
    
    AdvanceMonth(month)
    if(tableExist(monthName)) return

    const daypositions = setday_Position(year,month,day)
    const datestrings = setdate_Strings(daypositions,month,year)

    const table = buildTable(monthName,datestrings)
    addon_sheet(table)
} 

function setday_Position(year,month,day){
 
    const positions = [];
    const Daysat_month = new Date(year ,month + 1,0).getDate()

    for(let date = 1;date <= Daysat_month; date++){
        const actualday = new Date(year, month, date);
        if(actualday.getDay() == day) positions.push(date)
    }
    return positions
}

function Takemonth_Name(year,month){
    const data = new Date(year,month,1)
    return data.toLocaleString("pt-BR", { month: "long" }).toUpperCase();
}

function setdate_Strings(positions,month,year){

    const monthN = new Date(year,month,1).getMonth() + 1

    const datesStrings = []
    positions.forEach(e => {
        const day = e <= 9? `0${e}` : e  
        const month = monthN <= 9? `0${monthN}` : monthN  
        datesStrings.push(`${day}/${month}`)

    });
    return datesStrings
}