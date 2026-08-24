
const TablesState_control = [];

export function CreatTable_slot(id,lines){

    const tableSLot = {
        id,
        lines:lines.length
    };

    lines.forEach((e,i) => {
        tableSLot[`TR${i + 1}`] = {td0:e,td1:"",td2:""}
    });

    TablesState_control.push(tableSLot)
}

// --------------------------------------

export function updateSlot(locators){

    const {table,row,td} = findPosition(locators)
    table[row][td] = locators.text

}

function findPosition(locators){

    const table = TablesState_control.find(e => e.id == locators.id)

    const row = Object.keys(table).
    find(e => e == `TR${locators.tr}`)

    const td = Object.keys(table[row]).
    find(e => e == `td${locators.td}`)

    return {table,row,td}
}

// --------------------------------------

// criar função que leva os dados de TablesState_control para /Data