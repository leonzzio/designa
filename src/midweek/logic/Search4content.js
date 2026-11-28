import { InjectingsCTR } from "./InjectContent.js"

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

		local.appendChild(dateOption)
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
let selectedMonth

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


function security(weekText) {
	const matchingDate = Array.from(document.querySelectorAll(`div.content-midweek__date`))
		.find(date => date.textContent === weekText)
	const article = matchingDate?.closest(`article`)
	if (!article) return false

	article.scrollIntoView({behavior: `smooth`, block: `center`})
	article.focus({preventScroll: true})
	return true
}

const weeksContainer = document.querySelector(`div.month_week > div.weeks`)
weeksContainer?.addEventListener(`click`, async event => {
	if (!(event.target instanceof Element)) return

	const clickedWeek = event.target.closest(`div.Dateoption`)
	if (!clickedWeek || clickedWeek.parentElement !== weeksContainer || !selectedMonth) return

	try {
		const selectedMonthOption = Array.from(
			monthsContainer?.querySelectorAll(`div.Dateoption`) ?? []
		).find(monthOption => monthOption.textContent === selectedMonth)
		const year = selectedMonthOption?.dataset.year
		if (!year) throw new Error(`Could not find the year for the selected month.`)

		if (security(clickedWeek.textContent)) return

		const content = await window.search.pushContent({
			W: clickedWeek.textContent,
			M: selectedMonth,
			Y: year
		})
		 
		InjectingsCTR(content,{W: clickedWeek.textContent,M: selectedMonth,})

	} catch (error) {
		console.error(`Falha ao enviar a semana e o mess selecionados:`, error)
	}
})
