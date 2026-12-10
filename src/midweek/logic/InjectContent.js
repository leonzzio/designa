import { saveContent_DB } from "./db_mamageLocal.js";

let sheetTemplate = null
let startIndex_life = null

export function InjectingsCTR(content, addres, posiDb, persist = true){
 
    const articleTemplate = document.querySelector(`template`)
    ?.content.querySelector(`article.content-midweek`)
   
    sheetTemplate = articleTemplate.cloneNode(true)

    Details(content)
    treasures(content)
    ministry(content)
    life(content)
 
    const currentSheet = sheetTemplate
    setposition(addres, currentSheet, posiDb)
    injectInorder(undefined, currentSheet)
    restoreParticipants(content, currentSheet)
    restoreEditableFields(content, currentSheet)

    currentSheet.addEventListener(`focusout`, event => {
        if (!(event.target instanceof Element) || !event.target.closest(`div[contenteditable="true"]`)) return

        const savedContent = saveContent_DB(content, currentSheet)
         
    })

    if (persist) {
        saveContent_DB(content, currentSheet, false)
    }
}

export function InjectNoMeeting(date, posiDb){
    if (typeof date !== `string` || !date.trim()) {
        throw new TypeError(`A no-meeting notice must have a date.`)
    }

    const articleTemplate = document.querySelector(`template`)
        ?.content.querySelector(`article.content-midweek.nomeet`)
    const noticeArticle = articleTemplate?.cloneNode(true)
    const noticeDate = noticeArticle?.querySelector(`.nomeet__dates`)
    if (!noticeArticle || !noticeDate) {
        throw new Error(`The no-meeting notice template is incomplete.`)
    }

    noticeDate.textContent = date
    const position = (typeof posiDb === `string` || typeof posiDb === `number`)
        && String(posiDb).trim() !== ``
        && Number.isFinite(Number(posiDb))
        ? Number(posiDb)
        : undefined
    if (position !== undefined) {
        noticeArticle.dataset.position = String(position)
    }

    injectInorder(position, noticeArticle)
    return noticeArticle
}

function restoreParticipants(content, article) {
 
    if (!Array.isArray(content.participants)) return

    article.querySelectorAll(`div[role="textbox"]`).forEach((textbox, index) => {
        textbox.textContent = content.participants[index] ?? ``
    })

}

function restoreEditableFields(content, article) {

    if (!Array.isArray(content.editableFields)) return

    article.querySelectorAll(`div[contenteditable="true"]`).forEach((field, index) => {
        const value = content.editableFields[index]
        if (typeof value === `string`) field.textContent = value
    })
}

function Details(content){
  
    const { DETAILS } = content ?? {}
    const { date, "Cânticos": canticos } = DETAILS ?? {}
  
    const dateElement = sheetTemplate?.querySelector(`.content-midweek__date`)   
    dateElement.textContent = date

    const opening = sheetTemplate?.querySelector(`.content-midweek__header .line .content-midweek__opening`)
    opening.textContent = `Comentários finais (3 min) | ${canticos[0]} e oração`

    const canticoDivs = sheetTemplate.querySelectorAll(
        `.content-midweek__section--life .content-midweek__topic.cantico`
    )
    canticoDivs[0].textContent = canticos[1]
    canticoDivs[1].textContent = `${canticos[2]} e oração | Comentários iniciais (1 min)`
}

function treasures(content){
   
    const treasureText = content?.[`TESOUROS DA PALAVRA DE DEUS`]
  
    const firstTopic = sheetTemplate?.querySelector(
    `section.content-midweek__section--treasures .content-midweek__topic`)
  
    firstTopic.textContent = `1. ${treasureText}`
}
  
function ministry(content){

    const ministryItems = content?.[`FAÇA SEU MELHOR NO MINISTÉRIO`]
    startIndex_life = ministryItems.length + 4 
   
    const ministrySection = sheetTemplate?.querySelector(
        `section.content-midweek__section--ministry`
    )
    const lineTemplate = document.querySelector(`template`)
        ?.content.querySelector(`.lineTemplate .line`)
 

    for (const [index, item] of ministryItems.entries()) {
        const line = lineTemplate.cloneNode(true)
        const topic = line.querySelector(`.content-midweek__topic`)
        topic.textContent = `${index + 4}. ${item}`
        ministrySection.appendChild(line)
    }
}

function life(content){

    const lifeItems = content?.[`NOSSA VIDA CRISTÃ`]
    const filteredLifeItems = lifeItems.filter(item => !item.toLowerCase().includes(`tico`))

    const lifeSection = sheetTemplate?.querySelector(`section.content-midweek__section--life`)
    const lineTemplate = document.querySelector(`template`)
        ?.content.querySelector(`.lineTemplate .line`)
 
    let insertAfter = lifeSection.querySelector(`div.cantico`)
   
    for (const item of filteredLifeItems) {
        const line = lineTemplate.cloneNode(true)
        const topic = line.querySelector(`.content-midweek__topic`)
        topic.textContent = `${startIndex_life}. ${item}`
        insertAfter.after(line)
        insertAfter = line
        startIndex_life += 1
    }

    const line = lineTemplate.cloneNode(true)
    const topic = line.querySelector(`.content-midweek__topic`)
    topic.textContent = `${startIndex_life}. Estudo bíblico de congregação`
    line.classList.add(`line--study`)
    line.querySelector(`.content-midweek__study-label`).textContent = `Dirigente|Leitor:`
    insertAfter.after(line)
}

export function setposition(addres, targetSheet = sheetTemplate, posiDb){

    if (posiDb) {
        targetSheet.setAttribute(`data-position`, String(posiDb))
        return
    }
  
    const months = Array.from(
        document.querySelectorAll(`div.months > .Dateoption`),
        option => option.textContent.trim()
    )
    const weeks = Array.from(
        document.querySelectorAll(`div.weeks .Dateoption`),
        option => option.textContent.trim()
    )

    let monthNumber = 0
    for (let index = 0; index < months.length; index += 1) {
        if (months[index] === addres.M) {
            monthNumber = index + 1
            break
        }
    }

    let weekNumber = 0
    for (let index = 0; index < weeks.length; index += 1) {
        if (weeks[index] === addres.W) {
            weekNumber = index + 1
            break
        }
    }

    const position = `${monthNumber}${weekNumber}`
    if (typeof targetSheet?.setAttribute === `function`) {
        targetSheet.setAttribute(`data-position`, position)
    }
    return position
}

export function injectInorder(nomeet, targetSheet = sheetTemplate){

    const main = document.querySelector(`main`)
    if (!main || !targetSheet) {
        throw new Error(`The sheet cannot be inserted without a main element and a target sheet.`)
    }

    const position = Number(nomeet ?? targetSheet.dataset.position)
    const nextSheet = Number.isFinite(position)
        ? Array.from(main.querySelectorAll(`article`))
            .find(article => Number(article.dataset.position) > position)
        : null
    main.insertBefore(targetSheet, nextSheet ?? null)


    targetSheet.tabIndex = -1
    targetSheet.scrollIntoView({behavior: `smooth`, block: `center`})
    targetSheet.focus({preventScroll: true})
}

   
// a parte no front etá completa, agora vc deve fazer a sicronização no DB 