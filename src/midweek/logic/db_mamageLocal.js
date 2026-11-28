import { InjectingsCTR } from "./InjectContent.js"

export function saveContent_DB(content,addres){ 
    content.posi = { W:addres.W , M:addres.M }
    window.SaveState.midweek(content)
}

export function searchContent_DB(){

    return window.search.midweek()
        .then(content => {
            content.forEach(content => {
                const posii = content.posi
                delete content.posi
                InjectingsCTR(content, posii)
            })
        })
        .catch(error => {
            console.error(`Falha ao carregar o conteúdo de meio de semana:`, error)
        })
}

document.addEventListener(`DOMContentLoaded`, searchContent_DB)
