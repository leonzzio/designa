import { saveContent_DB } from "./db_mamageLocal.js";

let sheetTemplate = null
let startIndex_life = null

export function InjectingsCTR(content,addres){
 
    const articleTemplate = document.querySelector(`template`)
    ?.content.querySelector(`article.content-midweek`)
   
    sheetTemplate = articleTemplate.cloneNode(true)

    Details(content)
    treasures(content)
    ministry(content)
    life(content)

    setposition(addres)
    injectInorder()

    saveContent_DB(content,addres)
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
    insertAfter.after(line)
}

function setposition(addres){
  
    const months = Array.from(
        document.querySelectorAll(`div.months > .Dateoption`),
        option => option.textContent.trim()
    )
    const weeks = Array.from(
        document.querySelectorAll(`div.weeks > .Dateoption`),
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
    sheetTemplate.setAttribute(`data-position`, `${monthNumber}${weekNumber}`)
 
}


function injectInorder(){
   
    const main = document.querySelector(`main`)
    const sheetPosition = Number(sheetTemplate.dataset.position)
    let inserted = false

    for (const article of main.querySelectorAll(`article`)) {
        const articlePosition = Number(article.dataset.position)

        if (articlePosition > sheetPosition) {
            main.insertBefore(sheetTemplate, article)
            inserted = true
            break
        }
    }

    if (!inserted) {
        main.appendChild(sheetTemplate)
    }

    sheetTemplate.tabIndex = -1
    sheetTemplate.scrollIntoView({behavior: `smooth`, block: `center`})
    sheetTemplate.focus({preventScroll: true})
}

   