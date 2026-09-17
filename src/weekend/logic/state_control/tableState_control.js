
const TablesState = [];

export const TablesState_tools = {
    CreatSlot,
    updateSlot,
    ChangeDisplay_State,
    DeleteTable,
    TableInfos,
    saveOnDB
}

// --------
function CreatSlot(id,lines){

    const tableSLot = {
        id,
    };

    lines.forEach((e,i) => {
        tableSLot[`TR${i + 1}`] = {
            display: true,
            td0:e,
            td1:"",
            td2:""}
    });

    TablesState.push(tableSLot)
}

// --------------------------------------

function DeleteTable(table){
 
    const caption = table.querySelector(`caption`).textContent
    const table_I = TablesState.findIndex((table) => table.id == caption);
    TablesState.splice(table_I,1)
}

// --------------------------------------

function updateSlot(td,info){

    const locator = buildLocator(td)

    // when "focuOut" is triggered by set a tr with display none this prevent a modifier happen on the data base
    if(locator.id == -1) return
    
    const id = locator.id
    const Tr = `TR${locator.trI}`
    const key = `td${locator.trkey}`

    TablesState[id][Tr][key] = info    

}

// --------------------------------------

function ChangeDisplay_State(tr,info){

    const locator = buildLocator(tr)

    const id = locator.id
    const Tr = `TR${locator.trI}`

    TablesState[id][Tr].display = info
    if(info) return

    TablesState[id][Tr].td1 =""
    TablesState[id][Tr].td2 =""

}

// --------------------------------------


function buildLocator(td){

    const table = td.closest(`table`)
    const caption = table.querySelector(`caption`).textContent

    const locator =
    { 
        id : TablesState.findIndex( e => e.id == caption),
        trkey: td.cellIndex,
        trI : td.parentElement.rowIndex || td.rowIndex
    }

    return locator
}

// --------------------------------------


function TableInfos(info){

    const retunArray = []
    
    if(info == "id"){
        for(let key in TablesState){
            const obj = TablesState[key]
            retunArray.push(obj.id)
        }
    }

    return retunArray
}



// --------------------------------------

function saveOnDB(){

}


// criar função que leva os dados de TablesState_control para /Data