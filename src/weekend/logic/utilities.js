 
export function Template_Manage(query){
    return document.querySelector(`template`).content
    .querySelector(`${query}`).cloneNode(true)
}

// -----------------------------------------

// mark and unmark those holded elements depends on the method
export function updateElements_mark(mark,metho,refer){
    const element = refer || document.querySelectorAll(`table`)
    element.forEach(e=> e.classList[metho](mark)) 
}

// -----------------------------------------
 
export function DeactivateButton(refer){

    const button = refer || document.querySelector(`nav div.click`)
    if(!button) return

    button.classList.remove(`click`)
   
    Explication()
    const mark = button.id.split(`_`)[1]
    updateElements_mark(mark,`remove`)
}

// -----------------------------------------

//  This is necessary to removeEventListener works
const clean = (e) => {e.target.innerHTML = ""}
export async function Explication(type){

    const local = document.querySelector(`div.explication`)
    local.removeEventListener('transitionend', clean); 
 
    let text;
    if(type){
        text = Template_Manage(`[data-type=${type}]`)
        local.innerHTML = ""
    }
 
    if(text){
        local.classList.add(`active`)
        local.appendChild(text)
        return
    }

    local.classList.remove(`active`)
    local.addEventListener('transitionend', clean);
}

// -----------------------------------------
 
export function AdvanceMonth(month){

    const value = month + 1
    if(value > 11) return
 
    document.querySelector("select")
    .value =  value 

}


