import { processDatas } from "./Buildpaper/process.js"
 
// Listener to take infos for build new folder
document.querySelector(`aside button`).addEventListener(`click`, ()=>{

    const fildsets = document.querySelectorAll(`fieldset`)

    const month = document.querySelector(`select`).value
    const day = fildsets[0].querySelector(`input:checked`)?.value || " "
     
    processDatas(month,day)
})

// ---------------------------------

document.getElementById(`papers`).addEventListener(`click`,(e)=>{

    const clicked = e.target

    if(clicked.classList.contains(`remove`)) return clicked.closest(`div.a4`).remove();
} )