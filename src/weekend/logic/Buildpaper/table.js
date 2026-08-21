
export function buildTable(monthName,dates,img){
 
    const table = 
    document.querySelector(`template`).content
    .querySelector(`table`).cloneNode(true)

    table.querySelector(`caption`).textContent = monthName
    addlines(table,dates)

    if(img) addSpaceto_img()

    addon_html(table)
  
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

function addon_html(table){

    console.log(table);

    const div = document.createElement(`div`)
    div.classList.add(`a4`) 
    
    div.appendChild(table)

    document.getElementById(`papers`)
    .appendChild(div)

}

function addSpaceto_img(){


    
}