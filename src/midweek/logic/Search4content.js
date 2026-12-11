import { InjectingsCTR, injectInorder, setposition } from "./InjectContent.js"

function buildOptions(dates) {

	const local = document.querySelector(`div.month_week > ${dates.ref}`)
	if (!local) return

	local.replaceChildren()

	for (const textDate of dates.text) {
		const dateOption = document.createElement(`div`)

		dateOption.className = `Dateoption`
		dateOption.textContent = textDate

		if (dates.ref === `div.months`) {
			const monthParts = textDate.split(" ")
			dateOption.textContent = monthParts[0]
			dateOption.dataset.year = monthParts[2]
			dateOption.dataset.monthKey = textDate
		}

		if (dates.ref === `div.weeks`) {
			const weekOption = document.createElement(`div`)
			weekOption.className = `week-option`

			const noMeetingOption = document.createElement(`div`)
			noMeetingOption.className = `week-option__no-meeting`
			noMeetingOption.setAttribute(`aria-label`, `Opção de semana sem reunião`)
			noMeetingOption.title = `Opção de semana sem reunião`

			const noMeetingIcon = document.createElement(`img`)
			noMeetingIcon.src = `../../../icons/clean/calendar-x.png`
			noMeetingIcon.alt = ``
			noMeetingOption.appendChild(noMeetingIcon)

			weekOption.append(dateOption, noMeetingOption)
			local.appendChild(weekOption)
		} else {
			local.appendChild(dateOption)
		}
	}

	if (dates.ref === `div.months` || dates.ref === `div.weeks`) {
		const otherContainer = document.querySelector(
			`div.month_week > div.${dates.ref === `div.months` ? `weeks` : `months`}`
		)
		local.hidden = false
		if (otherContainer) otherContainer.hidden = true
		updateView(dates.ref === `div.weeks`)
	}
}

const header = document.querySelector(`.header`)
const backButton = document.querySelector(`.weeks-back`)
const monthWeek = document.querySelector(`.month_week`)
const connectionStatus = document.querySelector(`.connection-status`)
let selectedMonth
let connectivityCheckId = 0

async function updateConnectivity() {
	const checkId = ++connectivityCheckId
	if (monthWeek) {
		monthWeek.inert = true
		monthWeek.setAttribute(`aria-disabled`, `true`)
	}
	let isOnline = navigator.onLine
	if (isOnline) {
		const controller = new AbortController()
		const timeout = setTimeout(() => controller.abort(), 5000)
		try {
			await fetch(`https://www.jw.org/`, {
				method: `HEAD`,
				mode: `no-cors`,
				cache: `no-store`,
				signal: controller.signal
			})
		} catch {
			isOnline = false
		} finally {
			clearTimeout(timeout)
		}
	}
	if (checkId !== connectivityCheckId) return

	if (monthWeek) {
		monthWeek.inert = !isOnline
		monthWeek.setAttribute(`aria-disabled`, String(!isOnline))
	}
	if (connectionStatus) connectionStatus.hidden = isOnline
}

updateConnectivity()
window.addEventListener(`online`, updateConnectivity)
window.addEventListener(`offline`, updateConnectivity)

function updateView(showWeeks) {
	if (header) header.textContent = showWeeks ? `Semanas` : `Meses`
	if (backButton) backButton.hidden = !showWeeks
}

backButton?.addEventListener(`click`, () => {
	const monthsContainer = document.querySelector(`div.month_week > div.months`)
	const weeksContainer = document.querySelector(`div.month_week > div.weeks`)
	if (!monthsContainer || !weeksContainer) return

	monthsContainer.hidden = false
	weeksContainer.hidden = true
	updateView(false)
})


// Event to search for available months strings
document.addEventListener(`DOMContentLoaded`, async () => {
	try {
		const months = await window.search.cachedMonths()
		if (!Array.isArray(months)) {
			throw new TypeError(`O cache de meses retornou um valor inválido.`)
		}
		buildOptions({text: months, ref: `div.months`})
	} catch (error) {
		console.error(`Falha ao carregar os meses salvos:`, error)
	}
})

// Event to search for available months-weeks strings
const monthsContainer = document.querySelector(`div.month_week > div.months`)
monthsContainer?.addEventListener(`click`, async event => {

	if (!(event.target instanceof Element)) return

	const clickedMonth = event.target.closest(`div.Dateoption`)
	if (!clickedMonth || clickedMonth.parentElement !== monthsContainer) return

	selectedMonth = clickedMonth.textContent

	try {
		const weeks = await window.search.pushWeeks(
			clickedMonth.textContent,
			clickedMonth.dataset.year,
			clickedMonth.dataset.monthKey
		)
		if (!Array.isArray(weeks)) {
			throw new TypeError(`A busca de semanas retornou um valor inválido.`)
		}
		buildOptions({text: weeks, ref: `div.weeks`})
	} catch (error) {
		console.error(`Falha ao enviar o mês selecionado:`, error)
	}

})


function findSheetByDate(weekText) {
	return Array.from(document.querySelectorAll(`main > article.content-midweek`))
		.find(article => article
			.querySelector(`.content-midweek__date, .nomeet__dates`)
			?.textContent.trim() === weekText)
}

function security(weekText) {
	const article = findSheetByDate(weekText)
	if (article?.matches(`.nomeet`)) return false
	if (!article) return false

	article.scrollIntoView({behavior: `smooth`, block: `center`})
	article.focus({preventScroll: true})
	return true
}

const weeksContainer = document.querySelector(`div.month_week > div.weeks`)

// Clique em "sem reunião": cria um aviso com a data da semana selecionada.
weeksContainer?.addEventListener(`click`, async event => {
	
	if (!(event.target instanceof Element)) return

	const noMeetingOption = event.target.closest(`div.week-option__no-meeting`)
	if (!noMeetingOption) return

	const dateOption = noMeetingOption.closest(`div.week-option`)?.querySelector(`div.Dateoption`)
	const articleTemplate = document.querySelector(`template`)
		?.content.querySelector(`article.content-midweek.nomeet`)
	if (!selectedMonth || !dateOption || !articleTemplate) {
		console.error(`Não foi possível criar o aviso de semana sem reunião.`)
		return
	}

	const weekText = dateOption.textContent.trim()
	const existingSheet = findSheetByDate(weekText)
	if (existingSheet?.matches(`.nomeet`)) return

	const noticeArticle = articleTemplate.cloneNode(true)
	const noticeDate = noticeArticle.querySelector(`.nomeet__dates`)
	if (!noticeDate) {
		console.error(`O template do aviso não contém o campo de data.`)
		return
	}
	noticeDate.textContent = weekText
	const position = setposition({
		M: selectedMonth,
		W: noticeDate.textContent
	}, noticeArticle)

	try {
		const saved = await window.SaveState.noMeeting(weekText, position)
		if (!saved) return
	} catch (error) {
		console.error(`Falha ao salvar a semana sem reuniÃ£o:`, error)
		return
	}

	noticeArticle.dataset.position = position
	existingSheet?.remove()
	injectInorder(position, noticeArticle)
})

// Clique na data: carrega e insere a programação normal da semana selecionada.
weeksContainer?.addEventListener(`click`, async event => {
	if (!(event.target instanceof Element)) return

	const clickedWeek = event.target.closest(`div.Dateoption`)
	if (!clickedWeek || clickedWeek.closest(`div.weeks`) !== weeksContainer || !selectedMonth) return
	const weekText = clickedWeek.textContent.trim()

	try {
		const selectedMonthOption = Array.from(
			monthsContainer?.querySelectorAll(`div.Dateoption`) ?? []
		).find(monthOption => monthOption.textContent === selectedMonth)
		const year = selectedMonthOption?.dataset.year
		if (!year) throw new Error(`Could not find the year for the selected month.`)

		if (security(weekText)) return

		const content = await window.search.pushContent({
			W: weekText,
			M: selectedMonth,
			Y: year
		})

		if (security(weekText)) return
		findSheetByDate(weekText)?.remove()
		InjectingsCTR(content,{W: weekText,M: selectedMonth,})

	} catch (error) {
		console.error(`Falha ao enviar a semana e o mess selecionados:`, error)
	}
})
