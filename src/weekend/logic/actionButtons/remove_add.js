import { checkTRLimit } from "../state_control/generalState.js";
import {TablesState_tools } from "../state_control/tableState_control.js";
import {markElements} from "../utilities.js";

export function removeclicked(clicked){

    const tag = clicked.tagName
    if(tag ==`TH`){

        const table = clicked.closest(`table`)
        TablesState_tools.DeleteTable(table)
        applyAnimation(table)

        return
    }

    if(tag ==`TD`){

        const tr = clicked.closest(`tr`)

        cleantds(tr)
        TablesState_tools.ChangeDisplay(clicked,false)
        applyAnimation(tr)
       
        return
    }

    markElements(`remove`,`remove`)
}


function cleantds(tr){
    [...tr.querySelectorAll(`td`)].forEach((e,i) => {
        if(i > 0) e.textContent = " ";
    });
}

// ----------

export function addLine(clicked){

    const tr = clicked.closest(`tr`)
    const table = tr.closest(`table`)

    if(!table.classList.contains(`addLine`)) return

    const trNone = table.querySelector('tr[style*="display: none"]')
    trNone.style.display = "";

    TablesState_tools.ChangeDisplay(trNone,true)
    checkTRLimit(trNone,`table-row`)
}

// ----------
// Aux functions

// faça essa função ser mais geral, podendo receber diferentes animações
// deve servir tanto para add como para remove
// todas as ações executadas aqui devem receber alguma animação
export function applyAnimation(element,Animation){

    element.classList.add(`removeAnimation`)
    element.addEventListener('transitionend', () => {

        if(element.tagName == "TABLE") return element.remove()
        
        element.style.display = `none`
        element.classList.remove(`removeAnimation`)

        checkTRLimit(element,`none`)

    }, { once: true });
}

// Ultima feature antes do commit

// no tableState vc precisa fazer display:true quando addline for ativada

// Depois disso faça um mapeamento de do caminho de funções que o script faz quando cada action é usada
//  - faça isso para conseguir perceber melhorias e refinamentos na estrutura
