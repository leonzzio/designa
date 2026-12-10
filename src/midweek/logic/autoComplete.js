import { participantTextFits } from "./participantTextLimit.js";

let names = []
let matchingNames = []
let activeTarget = null
let activeSuggestionsBar = null
let actualText = ``
let actualTextStart = 0
let actualTextEnd = 0

document.addEventListener(`DOMContentLoaded`, async () => {
    try {
        names = await window.search.names()
        findMatchingNames()
    } catch (error) {
        console.error(`Falha ao carregar os nomes:`, error)
    }
})

function normalizeSearchValue(value) {
    return value
        .normalize(`NFD`)
        .replace(/\p{M}/gu, ``)
        .replace(/\p{P}/gu, ``)
        .toLocaleLowerCase()
        .trim()
}

function findMatchingNames() {
    const query = normalizeSearchValue(actualText)
    if (!query) {
        matchingNames = []
    } else {
        const startsWithMatches = names.filter(name => normalizeSearchValue(name).startsWith(query))

        if (startsWithMatches.length > 0) {
            matchingNames = startsWithMatches
        } else {
            const containsMatches = names.filter(name => normalizeSearchValue(name).includes(query))
            matchingNames = containsMatches
        }
    }

    renderMatchingNames()
}

function renderMatchingNames() {
    if (!activeTarget || !activeSuggestionsBar) return

    const suggestions = matchingNames.map(name => {
        const suggestion = document.createElement(`div`)
        suggestion.className = `autocomplete-suggestions__option`
        suggestion.setAttribute(`role`, `option`)
        suggestion.textContent = name
        return suggestion
    })

    activeSuggestionsBar.replaceChildren(...suggestions)
    activeSuggestionsBar.hidden = suggestions.length === 0

    if (suggestions.length > 0) positionSuggestionsBar()
}

function hideSuggestions() {
    if (activeSuggestionsBar) {
        activeSuggestionsBar.replaceChildren()
        activeSuggestionsBar.hidden = true
    }

    matchingNames = []
    actualText = ``
    actualTextStart = 0
    actualTextEnd = 0
    activeTarget = null
    activeSuggestionsBar = null
}

function placeCaretAtEnd(target) {
    const selection = window.getSelection()
    if (!selection) return

    const range = document.createRange()
    range.selectNodeContents(target)
    range.collapse(false)
    selection.removeAllRanges()
    selection.addRange(range)
}

function placeCaretAtTextOffset(target, offset) {
    const selection = window.getSelection()
    if (!selection) return

    const range = document.createRange()
    const textNode = target.firstChild
    if (textNode instanceof Text) {
        range.setStart(textNode, Math.min(offset, textNode.length))
        range.collapse(true)
    } else {
        range.selectNodeContents(target)
        range.collapse(false)
    }

    selection.removeAllRanges()
    selection.addRange(range)
}

document.addEventListener(`input`, event => {
    const target = event.target
    if (!(target instanceof HTMLElement) || !target.matches(`div[contenteditable="true"][role="textbox"]`)) return

    const article = target.closest(`article.content-midweek`)
    const suggestionsBar = article?.querySelector(`.autocomplete-suggestions`)

    activeTarget = target
    activeSuggestionsBar = suggestionsBar

    const selection = window.getSelection()
    const anchorNode = selection?.anchorNode

    if (
        !selection
        || !selection.isCollapsed
        || !anchorNode
        || !target.contains(anchorNode)
    ) {
        actualText = ``
        actualTextStart = 0
        actualTextEnd = 0
        findMatchingNames()
        return
    }

    const range = document.createRange()
    range.selectNodeContents(target)
    range.setEnd(anchorNode, selection.anchorOffset)
    const text = target.textContent ?? ``
    const caretOffset = range.toString().length

    let start = caretOffset
    while (start > 0 && !/\s/u.test(text[start - 1])) start--

    let end = caretOffset
    while (end < text.length && !/\s/u.test(text[end])) end++

    actualTextStart = start
    actualTextEnd = end
    actualText = text.slice(actualTextStart, actualTextEnd)
    findMatchingNames()
})

document.addEventListener(`keydown`, event => {
    if (event.key !== `Tab` || event.shiftKey) return

    const target = event.target
    if (!(target instanceof HTMLElement) || !target.matches(`div[contenteditable="true"][role="textbox"]`)) return

    const textboxes = [...document.querySelectorAll(`div[contenteditable="true"][role="textbox"]`)]
    const currentIndex = textboxes.indexOf(target)
    const nextTarget = textboxes[currentIndex + 1]
    if (!nextTarget) return

    event.preventDefault()
    nextTarget.focus()
    placeCaretAtEnd(nextTarget)
})

document.addEventListener(`keydown`, event => {
    if (event.key !== `Enter` || event.isComposing || event.shiftKey) return

    const target = event.target
    if (
        !(target instanceof HTMLElement)
        || target !== activeTarget
        || !activeSuggestionsBar
        || activeSuggestionsBar.hidden
        || matchingNames.length === 0
    ) return

    const currentText = target.textContent ?? ``
    if (currentText.slice(actualTextStart, actualTextEnd) !== actualText) return

    const selection = window.getSelection()
    const anchorNode = selection?.anchorNode
    if (!selection || !selection.isCollapsed || !anchorNode || !target.contains(anchorNode)) return

    const caretRange = document.createRange()
    caretRange.selectNodeContents(target)
    caretRange.setEnd(anchorNode, selection.anchorOffset)
    const caretOffset = caretRange.toString().length
    if (caretOffset < actualTextStart || caretOffset > actualTextEnd) return

    event.preventDefault()
    const selectedName = matchingNames[0]
    const replacementText = `${currentText.slice(0, actualTextStart)}${selectedName}${currentText.slice(actualTextEnd)}`
    if (!participantTextFits(target, replacementText)) return

    target.textContent = replacementText
    placeCaretAtTextOffset(target, actualTextStart + selectedName.length)
    hideSuggestions()
})

document.addEventListener(`focusout`, event => {
    if (event.target === activeTarget) hideSuggestions()
})

// POSITION
function positionSuggestionsBar() {
    const article = activeTarget.closest(`article.content-midweek`)

    const targetRect = activeTarget.getBoundingClientRect()
    const articleRect = article.getBoundingClientRect()
    const gap = 4
    const viewportMargin = 8

    activeSuggestionsBar.style.removeProperty(`max-height`)
    const suggestionsHeight = activeSuggestionsBar.getBoundingClientRect().height
    const spaceAbove = Math.max(0, targetRect.top - viewportMargin - gap)
    const spaceBelow = Math.max(0, window.innerHeight - targetRect.bottom - viewportMargin - gap)
    const fitsBelow = spaceBelow >= suggestionsHeight
    const fitsAbove = spaceAbove >= suggestionsHeight
    const showAbove = !fitsBelow && (fitsAbove || spaceAbove > spaceBelow)
    const availableSpace = showAbove ? spaceAbove : spaceBelow

    if (availableSpace < suggestionsHeight) {
        activeSuggestionsBar.style.maxHeight = `${availableSpace}px`
    }

    const renderedHeight = activeSuggestionsBar.getBoundingClientRect().height
    const topInViewport = showAbove
        ? targetRect.top - gap - renderedHeight
        : targetRect.bottom + gap

    activeSuggestionsBar.style.left = `${targetRect.left - articleRect.left - article.clientLeft}px`
    activeSuggestionsBar.style.top = `${topInViewport - articleRect.top - article.clientTop}px`
    activeSuggestionsBar.style.width = `${targetRect.width}px`
}
// -----------------------------------------------------------------
 