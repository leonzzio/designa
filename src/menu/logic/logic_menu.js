import { injectTablesState } from "../../weekend/logic/state_control/injectState.js"

const validAddresses = new Map([
    [`weekend`, `weekend`],
    [`meio-Semana`, `midweek`]
])
const weekendStatePreload = injectTablesState()
weekendStatePreload.catch(error => console.error(`Failed to preload weekend state:`, error))

window.search.pushMonths()
    .catch(error => console.error(`Falha ao carregar os meses:`, error))

document.getElementById(`options`).addEventListener(`click`, async (e)=>{
   
    const target = e.target instanceof Element ? e.target.closest(`button`) : null
    if (!target) return

    const destination = validAddresses.get(target.id)
    if (!destination) return

    if (destination === `weekend`) {
        try {
            await weekendStatePreload
        } catch {
            return
        }
    }

    await window.adress.switch(destination)
})


document.addEventListener(`keydown`, event => {
    if (!event.ctrlKey || event.key.toLowerCase() !== `r`) return
    event.preventDefault() 
})