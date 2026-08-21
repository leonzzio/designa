import { buildTable } from "./table.js"

export function processDatas(month,day,img){

    const year = new Date().getFullYear()

    const daypositions = setday_Position(year,month,day)
    const monthName = Takemonth_Name(year,month)
    const datestrings = setdate_Strings(daypositions,month,year)

    buildTable(monthName,datestrings,img)
}

function setday_Position(year,month,day){
 
    const positions = [];
    const Daysat_month = new Date(year ,month + 1 ,0).getDate()
    // i am using 0 here with the month + 1 to go forward one month 
    // and the value 0 take the last day of the past month, 
    // in this way i can know how much day the past month have

    for(let date = 1;date <= Daysat_month; date++){
        const actualday = new Date(year, month, date);
        if(actualday.getDay() == day) positions.push(date)
    }
    return positions
}

function Takemonth_Name(year,month){

    const data = new Date(year,month,1)
    const monthName = data
    .toLocaleString("pt-BR", { month: "long" }).toUpperCase();

    return monthName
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