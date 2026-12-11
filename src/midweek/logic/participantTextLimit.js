const textMeasureContext = document.createElement(`canvas`).getContext(`2d`)

export function participantTextFits(element, text) {
    if (!textMeasureContext) {
        throw new Error(`Não foi possível medir o texto do participante.`)
    }

    const elementStyle = getComputedStyle(element)
    const horizontalPadding = Number.parseFloat(elementStyle.paddingLeft)
        + Number.parseFloat(elementStyle.paddingRight)
    const maxWidth = element.clientWidth - horizontalPadding
    if (!Number.isFinite(maxWidth) || maxWidth <= 0) {
        throw new Error(`Não foi possível determinar a largura disponível para o texto do participante.`)
    }

    textMeasureContext.font = `${elementStyle.fontStyle} ${elementStyle.fontWeight} ${elementStyle.fontSize} ${elementStyle.fontFamily}`
    const normalizedText = text.replace(/\s+/gu, ` `)
    const letterSpacing = Number.parseFloat(elementStyle.letterSpacing) || 0
    const textWidth = textMeasureContext.measureText(normalizedText).width
        + Math.max(0, Array.from(normalizedText).length - 1) * letterSpacing

    return textWidth <= maxWidth
}

export function participantInputFits(element, inputEvent) {
    const insertedText = inputEvent.data ?? inputEvent.dataTransfer?.getData(`text/plain`)
    if (typeof insertedText !== `string`) return true

    const selection = window.getSelection()
    if (!selection || selection.rangeCount === 0) {
        return participantTextFits(element, `${element.textContent ?? ``}${insertedText}`)
    }

    const selectedRange = selection.getRangeAt(0)
    if (
        !element.contains(selectedRange.startContainer)
        || !element.contains(selectedRange.endContainer)
    ) {
        return participantTextFits(element, `${element.textContent ?? ``}${insertedText}`)
    }

    const prefix = document.createRange()
    prefix.selectNodeContents(element)
    prefix.setEnd(selectedRange.startContainer, selectedRange.startOffset)

    const suffix = document.createRange()
    suffix.selectNodeContents(element)
    suffix.setStart(selectedRange.endContainer, selectedRange.endOffset)

    return participantTextFits(element, `${prefix.toString()}${insertedText}${suffix.toString()}`)
}
