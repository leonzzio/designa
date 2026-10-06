import { addon_sheet } from "../sheet/sheetManage.js";
import { buildTable } from "../TableManage/BuildTable.js";
import { TablesState_tools } from "../TableManage/tableState_control.js";
/* 
export async function injectTablesState(){

    const state = await TablesState_tools.loadState_DB()
    if(!state) return

    state.forEach((e,i) => {
        const {id,...lines} = e
        
       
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

function tuneDisplay(table,lines,ctr){

    for(let e = 0; e < ctr.length; e++){
       
        if(lines[ctr[e]].display) continue; 
        const tr = table.querySelectorAll(`tr`)[e + 1]
        tr.style.display = `none`

    }
}

function addInfos(table,lines){
 
    const tr = [...table.querySelectorAll(`tbody tr`)].filter( e => e.style.display != "none")
    const lineInfo = Object.keys(lines)

    tr.forEach((e,i) =>{

        const td = [...e.querySelectorAll(`td`)]
        const local = lines[lineInfo[i]]
        
        if(local.display){
            td[1].innerText = local.td1
            td[2].innerText = local.td2
        }    
    })    
}
 */
//  Problemas
// 1 - parece que addInfos não ta funcionando muito bem
// 2 - por algum motivo o state que é salvo no weekendState ta sendo distorcido
// as vezes as linhas recebem display true apesar ded na verdade estarem com display none
// 3 - Preciso Salvar mais frenquentemente no state para evitar perca de informação quando por exemplo
// faça crt+R
// 4 - Quando eu buscar o state do DB preciso injetar ele no TablesState
// ================

// depois para o state está completo vai ser necessario
        // carregar os valores que o user escolheu para dia da reunião
        // carregar img que user colocou na folha caso tenha algum