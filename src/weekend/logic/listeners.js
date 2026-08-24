import { FindTheme } from "./BuildTable/injectTheme.js"
import { processDatas } from "./BuildTable/process.js"
import { updateSlot } from "./state_control/Savestate.js"
 
// Listener to take user input
document.querySelector(`aside button`).addEventListener(`click`, ()=>{

    const fildsets = document.querySelectorAll(`fieldset`)

    const month = Number(document.querySelector(`select`).value)
    const day = fildsets[0].querySelector(`input:checked`)?.value || " "
     
    processDatas(month,day)
})

// ---------------------------------

document.getElementById(`papers`).addEventListener(`click`,(e)=>{

    const clicked = e.target

    // vai ser necessario alem de remove retirar as tables afetadas do TablesState_control
    if(clicked.classList.contains(`remove`)) return clicked.closest(`div.a4`).remove();
} )

// ---------------------------------

document.getElementById(`papers`).addEventListener('input', (e)=>{

    const td = e.target
    if(Number(td.textContent)) FindTheme(Number(td.textContent),td)

    const table = td.closest(`table`)

    const locators =
    { 
        id : table.querySelector(`caption`).textContent,
        td : td.cellIndex,
        tr : td.parentElement.rowIndex,
        text: td.textContent
    }

    updateSlot(locators)
    
    // agora vc levar isso para state,e fazer o TablesState_control funcionar dinamicamente
    // sem que o use digitar deve salvar isso no objeto correto e na chave correta

    // depois disso quando for fechar o programar ou sair para o menu o TablesState_control deve ser salvo em /Data no local certo
    // e então, crie mecanismo que busca esse dados salvos e os aplica novamente na folha
    
    // decida se vai salvar em TablesState_control a cada digitação do user ou se isso vai acontecer somente quando o td mudar
    // 
})

// vai ser necessario ter mais controle sobre esses input de user
//  user um evento de keydown para detectar o Enter e outro de focusout 
// vai me dar mais controle sobre o input e terá o mesmo resultado final

// ---------------------------------
