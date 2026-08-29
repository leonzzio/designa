import { Actionprocess } from "./actionButtons/Dispatcher.js"
import { FindTheme } from "./BuildTable/injectTheme.js"
import { processDatas } from "./BuildTable/process.js"
import { Button_manage } from "./state_control/generalState.js"
import { TablesState_tools } from "./state_control/tableState_control.js"
import { Mark } from "./utilities.js"
// -------------------------
 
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
  
    // vai ser necessario tirar do state as tabelas que forem afetadas tambem
    // se a folha estiver com 0 tabelas ela tambem deve ser apagada
    if(clicked.classList.contains(`removePaper`)) return clicked.closest(`div.a4`).remove();
})

document.getElementById(`papers`).addEventListener('input', (e)=>{

    const td = e.target
    if(Number(td.textContent)) FindTheme(Number(td.textContent),td)

    TablesState_tools.updateSlot(td,td.textContent)
    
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

// This event assure that one click out of the table will disable the button and the unmark some elements 
document.addEventListener(`click`,(e)=>{

    // If mark return false it mean that have´n a active actions button
    const action = Mark()
    if(!action) return

    const click = e.target
    if(click.tagName != "TH" && click.tagName != "TD"){
        return Button_manage(`remove`,action)
    }

    Actionprocess(action,click)
})

document.querySelector(`nav`).addEventListener(`click`, (e)=>{

    e.stopPropagation()

    const clicked = e.target
    if(clicked.tagName == `NAV`) return

    const mark = Mark()
    if(mark) Button_manage(`remove`,mark)
    
    clicked.classList.add(`click`)
    Actionprocess(clicked.id) 

})

// ---------------------------------