import { Button_manage } from "./state_control/generalState.js"

export function Template_Manage(query){
    return document.querySelector(`template`).content
    .querySelector(`${query}`).cloneNode(true)
}

// -----------------------------------------

// defined what do with the clicked element
export function Mark(){  

    const activeButton = Button_manage()
    if(!activeButton) return false

    return activeButton.id.split(`_`)[1]
}

// -----------------------------------------

// mark and unmark those holded elements depends on the method
export function markElements(className,metho,exception){

    const element = exception || document.querySelectorAll(`table`)
    element.forEach(e=> e.classList[metho](className)) 

}
 

// -----------------------------------------
