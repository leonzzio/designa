const contenttableSelector = `[contenteditable="true"]`
const downloadButton = document.querySelector(`.tool-button`)

downloadButton.addEventListener(`click`, async () => {
    const articles = Array.from(document.querySelectorAll(`main > article.content-midweek`))
    if (articles.length === 0) {
        return
    }

    const getDate = article => article
        .querySelector(`.content-midweek__date, .nomeet__dates`)
        ?.textContent.trim()
    const initialDate = getDate(articles[0])
    const finalDate = getDate(articles[articles.length - 1])

    if (!initialDate || !finalDate) {
        const error = new Error(`Não foi possível determinar as datas das folhas para exportar.`)
        console.error(error)
        window.alert(error.message)
        return
    }

    const title = articles.length === 1
        ? `Designação ${initialDate}`
        : `Designação ${initialDate}-${finalDate}`
    const safeTitle = title.replace(/[<>:"/\\|?*\x00-\x1F]/g, `-`).replace(/[. ]+$/g, ``)

    try {
        await window.download.pdf(safeTitle)
    } catch (error) {
        console.error(`Falha ao exportar o PDF de meio de semana:`, error)
        window.alert(`Não foi possível exportar o PDF. Consulte o console para detalhes.`)
    }
})

document.addEventListener(`click`, async event => {
   
    if (!event.target.matches(`button.content-midweek__close`)) return
    
    const article = event.target.closest(`article.content-midweek`)
    if (!article) return
    if (article.matches(`.nomeet`)) {
        const date = article.querySelector(`.nomeet__dates`)?.textContent?.trim()
        try {
            await window.RemoveNoMeeting(date)
            article.remove()
        } catch (error) {
            console.error(`Falha ao remover o aviso de semana sem reuniÃ£o:`, error)
        }
        return
    }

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
