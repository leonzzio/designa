const contenttableSelector = `[contenteditable="true"]`

document.addEventListener(`click`, async event => {
   
    if (!event.target.matches(`button.content-midweek__close`)) return
    
    const article = event.target.closest(`article.content-midweek`)
    const date = article.querySelector(`.content-midweek__date`)?.textContent?.trim()

    try {
        await window.Remove({adress: date, where: `midweekStateRemove`})
        article.remove()
    } catch (error) {
        console.error(`Falha ao remover a folha de meio de semana:`, error)
    }
})

function isContenttableTarget(target) {
    return target instanceof Element && target.closest(contenttableSelector) !== null
}

document.addEventListener(`keydown`, event => {
    if (event.key !== `Enter` || !isContenttableTarget(event.target)) return
    event.preventDefault()
})

document.addEventListener(`beforeinput`, event => {
    if (event.inputType !== `insertParagraph` && event.inputType !== `insertLineBreak`) return
    if (!isContenttableTarget(event.target)) return
    event.preventDefault()
})
