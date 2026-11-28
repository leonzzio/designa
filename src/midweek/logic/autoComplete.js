let names = []
let matchingNames = []
let activeTarget = null
let activeSuggestionsBar = null
let searchText = ``

function findMatchingNames(value) {
    const query = normalizeSearchValue(value)
    matchingNames = query
        ? names.filter(name => normalizeSearchValue(name).startsWith(query)).slice(0, 4)
        : []
    renderMatchingNames()
}

function normalizeSearchValue(value) {
    return value
        .normalize(`NFD`)
        .replace(/\p{M}/gu, ``)
        .replace(/\p{P}/gu, ``)
        .toLocaleLowerCase()
        .trim()
}

function updateSearchText(event) {
    if (event.inputType === `deleteContentBackward`) {
        searchText = Array.from(searchText).slice(0, -1).join(``)
        return
    }

    if (
        typeof event.inputType !== `string`
        || !event.inputType.startsWith(`insert`)
        || typeof event.data !== `string`
    ) {
        searchText = ``
        return
    }

    if (searchText) {
        searchText += event.data
        return
    }

    const firstSearchCharacter = getFirstSearchCharacterIndex(event.data)
    if (firstSearchCharacter !== -1) {
        searchText = event.data.slice(firstSearchCharacter)
    }
}

function getFirstSearchCharacterIndex(value) {
    let index = 0
    for (const character of value) {
        if (normalizeSearchValue(character)) return index
        index += character.length
    }
    return -1
}

function renderMatchingNames() {

    const suggestions = matchingNames.map(name => {
        const suggestion = document.createElement(`div`)
        suggestion.className = `autocomplete-suggestions__option`
        suggestion.setAttribute(`role`, `option`)
        suggestion.textContent = name
        return suggestion
    })

    activeSuggestionsBar.replaceChildren(...suggestions)
    if (suggestions.length === 0) {
        activeSuggestionsBar.hidden = true
        return
    }

    activeSuggestionsBar.hidden = false
    positionSuggestionsBar()
}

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

document.addEventListener(`DOMContentLoaded`, async () => {
    try {
        names = await window.search.names()
    } catch (error) {
        console.error(`Falha ao carregar os nomes:`, error)
    }
})

document.addEventListener(`input`, event => {
    const target = event.target
    if (!(target instanceof HTMLElement) || !target.matches(`div[contenteditable="true"][role="textbox"]`)) return

    const article = target.closest(`article.content-midweek`)
    const suggestionsBar = article?.querySelector(`.autocomplete-suggestions`)
    if (!(suggestionsBar instanceof HTMLElement)) {
        throw new Error(`Barra de sugestões não encontrada no artigo ativo`)
    }

    if (activeSuggestionsBar && activeSuggestionsBar !== suggestionsBar) {
        activeSuggestionsBar.hidden = true
    }

    if (target !== activeTarget) searchText = ``
    activeTarget = target
    activeSuggestionsBar = suggestionsBar
    updateSearchText(event)
    findMatchingNames(searchText)
})

document.addEventListener(`keydown`, event => {
    if (event.key !== `Enter`) return

    const target = event.target
    if (
        !(target instanceof HTMLElement)
        || !target.matches(`div[contenteditable="true"][role="textbox"]`)
        || target !== document.activeElement
        || target !== activeTarget
        || !activeSuggestionsBar
        || activeSuggestionsBar.hidden
        || matchingNames.length === 0
        || !searchText
    ) return

    const caretOffset = getCaretOffset(target)
    if (caretOffset === null || caretOffset < searchText.length) return

    const currentText = target.textContent ?? ``
    const replacementStart = caretOffset - searchText.length
    if (currentText.slice(replacementStart, caretOffset) !== searchText) return

    event.preventDefault()
    const selectedName = matchingNames[0]
    target.textContent = `${currentText.slice(0, replacementStart)}${selectedName}${currentText.slice(caretOffset)}`
    placeCaretAt(target, replacementStart + selectedName.length)

    clearSuggestions()
})

function getCaretOffset(target) {
    const selection = window.getSelection()
    if (
        !selection
        || !selection.isCollapsed
        || !selection.anchorNode
        || !target.contains(selection.anchorNode)
    ) return null

    const range = document.createRange()
    range.selectNodeContents(target)
    range.setEnd(selection.anchorNode, selection.anchorOffset)
    return range.toString().length
}

function placeCaretAt(target, offset) {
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

function clearSuggestions() {
    if (activeSuggestionsBar) {
        activeSuggestionsBar.replaceChildren()
        activeSuggestionsBar.hidden = true
    }

    matchingNames = []
    searchText = ``
    activeTarget = null
    activeSuggestionsBar = null
}

document.addEventListener(`keydown`, event => {
    if (event.key !== `Tab`) return

    const target = event.target instanceof Element
        ? event.target.closest(`div[contenteditable="true"][role="textbox"]`)
        : null
    if (!(target instanceof HTMLElement) || target !== document.activeElement) return

    const textboxes = [...document.querySelectorAll(`div[contenteditable="true"][role="textbox"]`)]
    const currentIndex = textboxes.indexOf(target)
    if (currentIndex === -1) return

    if (event.shiftKey) {
        clearSuggestions()
        return
    }

    const nextTextbox = textboxes[currentIndex + 1]
    clearSuggestions()
    if (!nextTextbox) return

    event.preventDefault()
    nextTextbox.focus()
    placeCaretAt(nextTextbox, (nextTextbox.textContent ?? ``).length)
})

document.addEventListener(`click`, event => {
    if (activeSuggestionsBar && event.target instanceof Node && activeSuggestionsBar.contains(event.target)) return

    clearSuggestions()
})

function updateSuggestionsPosition() {
    if (activeSuggestionsBar && !activeSuggestionsBar.hidden) {
        positionSuggestionsBar()
    }
}

window.addEventListener(`resize`, updateSuggestionsPosition)
window.addEventListener(`scroll`, updateSuggestionsPosition, true)
