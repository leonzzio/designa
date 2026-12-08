import { InjectingsCTR, InjectNoMeeting } from "./InjectContent.js"

function getParticipants(article) {
    return [...article.querySelectorAll(`div[role="textbox"]`)]
        .map(textbox => textbox.textContent.trim())
}

export function saveContent_DB(content, article, updateExisting = true){

    content.participants = getParticipants(article)
    content.editableFields = [...article.querySelectorAll(`div[contenteditable="true"]`)]
        .map(field => field.textContent.trim())
    content.posi = article.dataset.position

    window.SaveState.midweek(content, updateExisting)

    return content
}

document.addEventListener(`DOMContentLoaded`, searchContent_DB)
export function searchContent_DB(){
    
    return window.search.midweek()
    .then(content => {
        content.forEach(content => {
            if (typeof content?.nomeetingDate === `string`) {
                InjectNoMeeting(content.nomeetingDate, content.posi)
                return
            }

            const posii = content.posi
            const posiDb = typeof posii === `string` || typeof posii === `number` ? posii : undefined
            const addres = posiDb === undefined ? posii : undefined
            InjectingsCTR(content, addres, posiDb, false)
        })
    })
    .catch(error => {
        console.error(`Falha ao carregar o conteúdo de meio de semana:`, error)
    })
}

document.addEventListener(`keydown`, event => {
    if (!event.ctrlKey || event.key.toLowerCase() !== `r`) return
    event.preventDefault() 
})
    

