import { participantInputFits } from "./participantTextLimit.js";

const contenttableSelector = `[contenteditable="true"]`
const downloadButton = document.querySelector(`.tool-button`)
const printTextSelector = `main > article.content-midweek:not(.nomeet) .content-midweek__topic, main > article.content-midweek:not(.nomeet) #midweek-opening`
const participantSelector = `.content-midweek__participant[contenteditable="true"]`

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

    let restoreInterfaceLineBreaks = () => {}

    try {
        restoreInterfaceLineBreaks = preserveInterfaceLineBreaks()
        await window.download.pdf(safeTitle)
    } catch (error) {
        console.error(`Falha ao exportar o PDF de meio de semana:`, error)
        window.alert(`Não foi possível exportar o PDF. Consulte o console para detalhes.`)
    } finally {
        restoreInterfaceLineBreaks()
    }
})

function preserveInterfaceLineBreaks() {
    const elements = Array.from(document.querySelectorAll(printTextSelector))
    const insertedBreaks = []

    const restoreLineBreaks = () => {
        for (const lineBreak of insertedBreaks) {
            lineBreak.remove()
        }
        for (const element of elements) {
            element.normalize()
        }
    }

    try {
        for (const element of elements) {
            if (element.querySelector(`br, div, p, li`)) continue

            const breaksByTextNode = new Map()
            for (const lineBreak of getVisualLineBreaks(element)) {
                const offsets = breaksByTextNode.get(lineBreak.node) ?? []
                offsets.push(lineBreak.offset)
                breaksByTextNode.set(lineBreak.node, offsets)
            }

            for (const [textNode, offsets] of breaksByTextNode) {
                offsets.sort((left, right) => right - left)
                for (const offset of offsets) {
                    const range = document.createRange()
                    range.setStart(textNode, offset)
                    range.collapse(true)

                    const lineBreak = document.createElement(`br`)
                    range.insertNode(lineBreak)
                    insertedBreaks.push(lineBreak)
                }
            }
        }
    } catch (error) {
        restoreLineBreaks()
        throw error
    }

    return restoreLineBreaks
}

function getVisualLineBreaks(element) {
    const textWalker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
    const range = document.createRange()
    const lineBreaks = []
    let previousLineTop = null
    let textNode

    while ((textNode = textWalker.nextNode())) {
        for (let offset = 0; offset < textNode.length; offset += 1) {
            range.setStart(textNode, offset)
            range.setEnd(textNode, offset + 1)

            const rect = Array.from(range.getClientRects())
                .find(item => item.width > 0 && item.height > 0)
            if (!rect) continue

            if (previousLineTop !== null && Math.abs(rect.top - previousLineTop) > 1) {
                lineBreaks.push({ node: textNode, offset })
            }
            previousLineTop = rect.top
        }
    }

    return lineBreaks
}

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

document.addEventListener(`beforeinput`, event => {
    const target = event.target
    if (
        !(target instanceof HTMLElement)
        || !target.matches(participantSelector)
        || !event.inputType.startsWith(`insert`)
    ) return

    if (!participantInputFits(target, event)) event.preventDefault()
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
