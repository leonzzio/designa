import { addon_sheet } from "../sheet/sheetManage.js";
import { buildTable } from "../TableManage/BuildTable.js";
import { TablesState_tools } from "../TableManage/tableState_control.js";
import { Template_Manage } from "../utilities.js";

export async function injectTablesState(){

    if(!document.querySelector(`section#papers`)){
        await window.search.preloadWeekendState()
        return
    }

    const { state, Img } = await TablesState_tools.loadState_DB()
    if(!state) return

    injectImgState(Img)

    state.forEach((e,i) => {

        const { id, day, ...lines } = e

        if (Object.hasOwn(e, "day")){
            selectDay(day)
            return
        }

        const dates = []
        for(let line in lines){
            dates.push(lines[line].td0)
        }

        const table = buildTable(id,dates)
        tuneDisplay(table,lines,Object.keys(lines))
        addInfos(table, lines)
        addon_sheet(table)
    });

}

function injectImgState(Img){

    const papers = document.querySelector(`section#papers`)
    const imageReferences = Img.map((imageData,position) =>{
        const imageReference = typeof imageData === `string`
            ? { img: imageData, index: position }
            : imageData

        if(
            !imageReference
            || typeof imageReference.img !== `string`
            || imageReference.img.trim() === ``
            || !Number.isInteger(imageReference.index)
            || imageReference.index < 0
        ){
            throw new TypeError(`Saved image must include a non-empty source and a non-negative sheet index`)
        }

        return imageReference
    })

    for(const imageReference of imageReferences){
        while(papers.children.length <= imageReference.index){
            papers.appendChild(Template_Manage(`div.a4`))
        }

        const sheet = papers.children[imageReference.index]
        if(!sheet.matches(`div.a4`)){
            throw new TypeError(`Saved image index does not point to a sheet`)
        }

        const image = sheet.querySelector(`div.sheetImg`)
            || Template_Manage(`div.sheetImg`)
        image.querySelector(`img`).src = imageReference.img

        if(!image.isConnected) sheet.prepend(image)

        const imageIcon = sheet.querySelector(`div.sheet_actions span.img img`)
        if(imageIcon) imageIcon.setAttribute(`src`, `../../../icons/dark/imgRemove.png`)
    }
}

function selectDay(day){

    const fieldset = document.querySelector(`fieldset`)
    const label = [...fieldset.querySelectorAll(`label`)].find(label => label.textContent.trim() === day)
    const input = label?.querySelector(`input`)

    if (input) input.click()
}

function tuneDisplay(table,lines,ctr){

    for(let e = 0; e < ctr.length; e++){

        if(lines[ctr[e]].display) continue;
        const rowNumber = Number(ctr[e].replace(`TR`, ``))
        const tr = table.querySelectorAll(`tbody tr`)[rowNumber - 1]
        if(!tr) continue
        tr.style.display = `none`

    }
}

function addInfos(table,lines){

    for(const [lineKey, local] of Object.entries(lines)){
        const rowNumber = Number(lineKey.replace(`TR`, ``))
        const tr = table.querySelectorAll(`tbody tr`)[rowNumber - 1]
        if(!tr) continue

        const td = [...tr.querySelectorAll(`td`)]
        td[1].innerText = local.td1
        td[2].innerText = local.td2
    }
}
