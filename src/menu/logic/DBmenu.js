let nameManagerDialog = null
let isLoadingNameManager = false

function normalizeNameSearchText(value) {
    return value
        .normalize(`NFD`)
        .replace(/\p{M}/gu, ``)
        .replace(/\p{P}/gu, ``)
        .toLocaleLowerCase()
        .trim()
}

function collectNamesAndRemoveEmptyItems(nameList) {
    const names = []

    nameList.querySelectorAll(`li.name-manager__item`).forEach(item => {
        const values = [...item.querySelectorAll(`.name-manager__name[contenteditable="true"]`)]
            .map(editableName => editableName.textContent.trim())
            .filter(Boolean)

        if (values.length === 0) {
            item.remove()
            return
        }

        names.push(...values)
    })

    return names
}

function populateNameList(names, itemTemplate, nameList) {
    names.forEach(name => {
        const item = itemTemplate.cloneNode(true)
        const editableName = item.querySelector(`.name-manager__name[contenteditable="true"]`)
        if (!(editableName instanceof HTMLElement)) {
            throw new Error(`Não foi possível encontrar o campo editável no item de nome.`)
        }

        editableName.textContent = name
        nameList.append(item)
    })
}

function updateNameCount(nameList, countOutput) {
    countOutput.textContent = `${nameList.querySelectorAll(`li`).length} registros`
}

document.getElementById(`open-name-manager`).addEventListener(`click`, async () => {
    if (nameManagerDialog?.open || isLoadingNameManager) return

    isLoadingNameManager = true
    let names
    try {
        names = await window.search.names()
    } catch (error) {
        console.error(`Falha ao carregar os nomes:`, error)
        return
    } finally {
        isLoadingNameManager = false
    }
 
    const nameManager = document.querySelector(`template`)?.content
        .querySelector(`.name-manager`)?.cloneNode(true)

    const dialog = document.createElement(`dialog`)
    dialog.className = `name-manager-dialog`
    dialog.append(nameManager)

    const itemTemplate = document.querySelector(`template`)?.content
        .querySelector(`li.name-manager__item`)
    const nameList = dialog.querySelector(`.name-manager__list`)
    const countOutput = dialog.querySelector(`.name-manager__count`)
    const addButton = dialog.querySelector(`.name-manager__add`)
    const searchInput = dialog.querySelector(`input[type="search"]`)
    if (!(searchInput instanceof HTMLInputElement)) {
        throw new Error(`Campo de pesquisa do banco de nomes não encontrado`)
    }

    if (names.length > 0) populateNameList(names, itemTemplate, nameList)
    updateNameCount(nameList, countOutput)

    let searchQuery = ``
    const clearSearchHighlights = () => {
        nameList.querySelectorAll(`.name-manager__name.is-search-match`)
            .forEach(name => name.classList.remove(`is-search-match`))
    }
    const searchNames = () => {
        const query = normalizeNameSearchText(searchQuery)
        if (!query) return

        let firstMatch = null
        nameList.querySelectorAll(`li.name-manager__item`).forEach(item => {
  
            const editableName = item.querySelector(`div[role="textbox"]`)

            const value = normalizeNameSearchText(editableName.textContent ?? ``)
            if (value === query || value.startsWith(query)) {
                editableName.classList.add(`is-search-match`)
                if (!firstMatch) firstMatch = editableName
            }
        })

        firstMatch?.focus()
    }

    searchInput.addEventListener(`input`, () => {
        searchQuery = searchInput.value.trim()
    })
    searchInput.addEventListener(`keydown`, event => {
        if (event.key !== `Enter`) return
        event.preventDefault()
        searchQuery = searchInput.value.trim()
        searchNames()
    })
    dialog.addEventListener(`click`, clearSearchHighlights)
   
    const addNameItem = () => {
        const item = itemTemplate.cloneNode(true)
        const editableName = item.querySelector(`.name-manager__name[contenteditable="true"]`)
        if (!(editableName instanceof HTMLElement)) {
            throw new Error(`Não foi possível encontrar o campo editável no item de nome.`)
        }

        nameList.append(item)
        updateNameCount(nameList, countOutput)
        editableName.focus()
    }

    addButton.addEventListener(`click`, addNameItem)
    nameList.addEventListener(`click`, async event => {
        if (!(event.target instanceof Element)) return

        const deleteButton = event.target.closest(`button.name-manager__action.name-manager__action--delete`)
        const item = deleteButton?.closest(`li.name-manager__item`)
        if (!item || !nameList.contains(item)) return

        const editableName = item.querySelector(`.name-manager__name[contenteditable="true"]`)
      
        const name = editableName.textContent.trim()
        try {
            await window.Remove({where: `removeFromnames`, adress: name})
            item.remove()
            updateNameCount(nameList, countOutput)
        } catch (error) {
            console.error(`Falha ao remover o nome:`, error)
        }
    })
    nameList.addEventListener(`keydown`, event => {
        if (event.key !== `Enter` || !(event.target instanceof Element)) return
        if (!event.target.closest(`.name-manager__name[contenteditable="true"]`)) return

        event.preventDefault()
        addNameItem()
    })
    dialog.querySelector(`.name-manager__close`).addEventListener(`click`, () => {
        const names = collectNamesAndRemoveEmptyItems(nameList)
        updateNameCount(nameList, countOutput)
        window.SaveState.names(names)
        dialog.close()
    })
    dialog.addEventListener(`close`, () => {
        dialog.remove()
        if (nameManagerDialog === dialog) nameManagerDialog = null
    })

    document.body.append(dialog)
    nameManagerDialog = dialog
    dialog.showModal()
})



