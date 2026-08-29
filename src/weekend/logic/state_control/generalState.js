import { removeclicked } from "../actionButtons/remove_add.js"
import { markElements } from "../utilities.js"

// Nav ----------------------------------
export function Button_manage(method,mark){
  
    const active = document.querySelector(`nav div.click`)
    if(!active) return false
    if(!method) return active

    active.classList[method](`click`)
    markElements(mark,`remove`)
}

// Table ----------------------------------
export function requiringTR(){

    const missingTR = []
    const tables = document.querySelectorAll(`table`)

    for(let table of tables){

        const trs = [...table.querySelectorAll(`tr`)]
        const Line = trs.find(e => e.style.display == `none`)
        if(Line) missingTR.push(table) ; continue
        
    }
    return missingTR
}

// Visibility is the tr that have´n the display searching for
export function checkTRLimit(tr,display){
 
    const table = tr.closest(`table`)
    const trs = [...table.querySelectorAll(`tbody tr`)]
    const visibility = trs.find(e => getComputedStyle(e).display != display)
     
    if(display == `none` && !visibility) return removeclicked(table.querySelector(`th`))
    if(!visibility) table.classList.remove(`addLine`)
}


