
export function buildTable(monthName,dates,img){
 
    const table = 
    document.querySelector(`template`).content
    .querySelector(`table`).cloneNode(true)

    table.querySelector(`caption`).textContent = monthName

    addlines(table,dates)
    if(img) addSpaceto_img()
    addon_sheet(table)
  
}

function addlines(table,dates){
 
    const tbody = table.querySelector(`tbody`)

    for(let e = 1; e < dates.length; e++){
        tbody.appendChild(creatLines())
    }
   
}

function creatLines(){

    const tr = document.createElement(`tr`)

    for(let e = 0; e < 3; e++){
    
        const td = document.createElement(`td`)
        td.contentEditable = true;
        tr.appendChild(td)

    }
    return tr
}

function addon_sheet(table){

    const sheet = setSheet()
    sheet.appendChild(table)

    document.getElementById(`papers`)
    .appendChild(sheet)

}

function setSheet(){
  
    const sheets = [...document.querySelectorAll(`div.a4`)]
    const sheetSpace = sheets?.find(e => {
        return e.querySelectorAll('table').length == 1
    }) 

    if(!sheetSpace){
        const Newsheet = document.createElement(`div`)
        Newsheet.classList.add(`a4`) 
        return Newsheet
    }
    return sheetSpace
}


function addSpaceto_img(){


    
}

// Faça um novo arquivo apenas para editar coisas da folha
// como a adição de imagens ou se ja tem o mes selecionado e coisas do tipo
// 