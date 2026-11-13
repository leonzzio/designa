import { dispatcher  } from "./actionButtons/buttonDispatcher .js"
import { processDatas } from "./TableManage/process.js"
import { RemoveSheet } from "./state_control/generalState.js"
import { DeactivateButton} from "./utilities.js"
import { handleKeydown } from "./TableManage/manage_keydown.js"
import { injectTablesState } from "./state_control/injectState.js"
import { TablesState_tools } from "./TableManage/tableState_control.js"
import { addImg } from "./sheet/sheetManage.js"

const papers = document.getElementById(`papers`)
const toolButtons = document.querySelectorAll(`.tool-panel > nav > div`)

document.getElementById(`meio-Semana`).addEventListener(`click`, () => {
    window.adress.switch(`midweek`)
})

function hasTables(){
    return papers.querySelector(`table`) !== null
}

function updateToolsAvailability(){
    const disabled = !hasTables()

    toolButtons.forEach(button => {
        button.setAttribute(`aria-disabled`, String(disabled))
    })

    if(disabled){
        const activeButton = document.querySelector(`.tool-panel > nav > div.click`)
        if(activeButton) DeactivateButton(activeButton)

        const detailsPanel = document.querySelector(`.tool-panel > .details`)
        if(detailsPanel.classList.contains(`active`)) detailsPanel.classList.remove(`active`)
    }
}

updateToolsAvailability()
new MutationObserver(updateToolsAvailability).observe(papers, { childList: true, subtree: true })
// -------------------------

document.addEventListener('DOMContentLoaded', () => {
    injectTablesState()
});

document.querySelector(`fieldset`).addEventListener(`click`, (event) => {

    const input = event.target.closest(`input`)
    if (!input) return

    const label = input.parentElement
    if (label.tagName !== `LABEL`) return

    TablesState_tools.setStandartDay(label.textContent.trim())
})

// beforeunload

// -------------------------

// Listener to take user input
document.querySelector(`aside button`).addEventListener(`click`, ()=>{

    const fildsets = document.querySelector(`fieldset`)
    const month = Number(document.querySelector(`select`).value)
    const day = fildsets.querySelector(`input:checked`)?.value || " "

    processDatas(month,day)
})

// ---------------------------------

document.getElementById(`papers`).addEventListener(`click`,(e)=>{

    const clicked = e.target.closest(`span`)
    if(!clicked) return

    if(clicked.classList.contains(`img`)) addImg(clicked)
    if(clicked.classList.contains(`removeSheet`)) RemoveSheet(clicked.closest(`div.a4`));

}) 

document.getElementById(`papers`).addEventListener('keydown', (e)=> handleKeydown(e.key,e.target) )
document.getElementById(`papers`).addEventListener('focusout', (e)=> handleKeydown(`focusOut`,e.target) )

// ---------------------------------

document.querySelector(`div.details`).addEventListener(`click`, (e)=>{

    const clicked = e.target.closest(`div.pdf-option, div.img-option`)
    if(!clicked || !e.currentTarget.contains(clicked) || !hasTables()) return

    const option = clicked.classList.contains(`pdf-option`) ? `pdf-option` : `img-option`
    dispatcher(option, clicked)
})

document.querySelector(`nav`).addEventListener(`click`, (e)=>{

    e.stopPropagation()
    if(!hasTables()) return updateToolsAvailability()
    const clicked = e.target.closest(`div`)
    if(!clicked) return DeactivateButton()

    DeactivateButton()
    clicked.classList.add(`click`)

    dispatcher(clicked.id,clicked) 
})

// This event assure that one click out of the table will disable the button and the unmark some elements 
document.addEventListener(`click`, (e)=>{

    const clicked = e.target    
    if(!clicked.closest(`table`)) return DeactivateButton()

    const action = 
    document.querySelector(`nav div.click`)?.id.split(`_`)[1]
    if(!action) return

    dispatcher(action,clicked)

})

// ---------------------------------