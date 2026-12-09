
const TablesState = [];

export const TablesState_tools = {
    CreatSlot,
    setStandartDay,
    updateSlot,
    ChangeDisplay_State,
    DeleteTable,
    StateInfos,
    saveOnDB,
    loadState_DB
}

// --------

function setStandartDay(day = ""){

    const standardDay = TablesState.find(obj => Object.hasOwn(obj, "day"));

    if (standardDay) standardDay.day = day;
    else TablesState.push({ day });

    saveOnDB();
}

// --------

function CreatSlot(id,lines){
    if (verifyid_State(id)) return;

    const tableSLot = { id };

    lines.forEach((line,index) => {
        tableSLot[`TR${index + 1}`] = {
            display: true,
            td0: line,
            td1: "",
            td2: ""
        };
    });
    TablesState.push(tableSLot);
    saveOnDB();
}

function verifyid_State(id){
    return TablesState.some(state => state.id === id);
}

// --------------------------------------

function DeleteTable(table){

    const caption = table.querySelector(`caption`);
    if(!caption) {
        saveOnDB();
        return;
    }

    const captionText = caption.textContent;
    const tableIndex = TablesState.findIndex(state => state.id === captionText);
    if(tableIndex === -1) return

    TablesState.splice(tableIndex,1);
    saveOnDB();
}


// --------------------------------------

function updateSlot(td,info){

    const locator = buildLocator(td)

    // when "focuOut" is triggered by set a tr with display none this prevent a modifier happen on the data base
    if(locator.id == -1) return

    const id = locator.id
    const Tr = `TR${locator.trI}`
    const key = `td${locator.trkey}`

    TablesState[id][Tr][key] = info.trim()
    saveOnDB();
}

// --------------------------------------

function ChangeDisplay_State(tr,info){

    const locator = buildLocator(tr)
    if(locator.id === -1) return

    const id = locator.id
    const Tr = `TR${locator.trI}`

    TablesState[id][Tr].display = info;
    if(!info){
        TablesState[id][Tr].td1 = ``
        TablesState[id][Tr].td2 = ``
    }
    saveOnDB();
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


function StateInfos(info){

    const retunArray = []

    if(info == "id"){

        for(let key in TablesState){
            const obj = TablesState[key]
            retunArray.push(obj.id)
        }
        return retunArray
    }

    return TablesState
}

// --------------------------------------

async function saveOnDB(){
    try {
        await Promise.all([
            window.SaveState.weekend(TablesState),
            saveImageReferences()
        ])
    } catch (error) {
        console.error(`Falha ao salvar o estado do fim de semana:`, error)
    }
}

async function saveImageReferences(){
    const imageReferences = [...document.querySelectorAll(`div.a4 img`)]
        .filter(image => !image.closest(`.sheet_actions`))
        .map(image => {
            const sheet = image.closest(`div.a4`)
            const source = image.getAttribute(`src`)
            const index = [...sheet.parentElement.children].indexOf(sheet)

            return { img: source, index }
        })
        .filter(image => image.img !== null && image.img.trim() !== ``)

    await window.SaveState.arrayImg(imageReferences)
}
// --------------------------------------

async function loadState_DB(){

    const savedState = await window.search.weekendState()

    const state = JSON.parse(savedState)

    if(state.length > 0) TablesState.push(...state)
    const Img = JSON.parse(await window.search.arrayImg())
    return {state, Img}
}

