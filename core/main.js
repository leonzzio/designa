import { app, BrowserWindow, ipcMain, dialog } from 'electron';
import { writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import path from 'path'
import { dbManage } from '../DB/DB_manage.js';
import { buscarEProcessar, getweeks, pushContent } from './Scraping.js';

let win;

let weekendStateCache;
let monthsPromise;

//  usada para guardar os valores de meses e semanas para a midweek
let monthsCache;
const weekContent = Object.create(null);

const weeksPromises = new Map();
function createWindow(){

    win = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences:{
        nodeIntegration: false,
        contextIsolation: true,
        preload: path.join(import.meta.dirname,'preload.js')
    }
    }); 

    win.loadFile('src/menu/interface/menu.html');
}

// Used to change address
const pagePaths = new Map([
    [`weekend`, `src/weekend/interface/weekend.html`],
    [`midweek`, `src/midweek/interface/midweek.html`]
])

ipcMain.on(`adress`, async (event,local)=>{
    const pagePath = pagePaths.get(local)
    if (!pagePath) {
        console.error(`Unknown page address:`, local)
        return
    }

    await win.loadFile(pagePath)
})

ipcMain.handle(`search`, (event,request,read)=>{
    if(read && weekendStateCache && Object.hasOwn(weekendStateCache, request.look)){
        return weekendStateCache[request.look]
    }

    return dbManage(request.look,request.data,read)
})

ipcMain.handle(`pushMonths`, ()=>{
    return getMonths()
})

ipcMain.handle(`pushWeeks`, (event, month, year, monthKey)=>{
    return getWeeks(month, year, monthKey)
})

ipcMain.handle(`pushContent`, async (_event, selection)=>{
    const selectedWeek = selection?.W
    if (typeof selectedWeek !== `string`) {
        throw new TypeError(`Expected the selected week to be a string.`)
    }

    if (Object.hasOwn(weekContent, selectedWeek)) {
        return weekContent[selectedWeek]
    }

    const content = await pushContent(selection)
    const date = content?.DETAILS?.date
    if (typeof date !== `string` || !date.trim()) {
        throw new Error(`Scraped workbook content is missing its date.`)
    }

    weekContent[date] = content
    return content
})

ipcMain.handle(`midweek:no-meeting`, (_event, date, position)=>{
    return dbManage(`midweekStateNoMeeting`, { date, posi: position })
})

ipcMain.handle(`midweek:no-meeting-remove`, (_event, date)=>{
    return dbManage(`midweekStateNoMeetingRemove`, date)
})

ipcMain.handle(`months:cached`, ()=>{
    return getMonths()
})

function getMonths() {
    if (monthsCache !== undefined) {
        return Object.keys(monthsCache)
    }

    if (!monthsPromise) {
        monthsPromise = buscarEProcessar(`https://www.jw.org/pt/biblioteca/jw-apostila-do-mes/`, `months`)
            .then(months => {
                monthsCache = Object.fromEntries(months.map(month => [month, null]))
                return Object.keys(monthsCache)
            })
            .catch(error => {
                monthsPromise = undefined
                throw error
            })
    }

    return monthsPromise
}

async function getWeeks(month, year, monthKey) {
    await getMonths()

    if (typeof monthKey !== `string` || !Object.hasOwn(monthsCache, monthKey)) {
        throw new Error(`Unknown month selected for weeks lookup: ${monthKey}`)
    }

    if (Array.isArray(monthsCache[monthKey])) {
        return monthsCache[monthKey]
    }

    let weeksPromise = weeksPromises.get(monthKey)
    if (!weeksPromise) {
        weeksPromise = getweeks(month, year)
            .then(weeks => {
                monthsCache[monthKey] = weeks
                return weeks
            })
            .finally(() => {
                weeksPromises.delete(monthKey)
            })
        weeksPromises.set(monthKey, weeksPromise)
    }

    return weeksPromise
}

ipcMain.handle(`weekend:preload`, ()=>{
    weekendStateCache = {
        weekendState: dbManage(`weekendState`, 0, true),
        arrayImg: dbManage(`arrayImg`, 0, true)
    }
    return true
})

ipcMain.handle(`SaveState`, (_event, state) => {
    try {
        const result = dbManage(state.local, state.data, false, state.updateExisting)

        if (weekendStateCache && state.local === `weekendState`) {
            weekendStateCache.weekendState = JSON.stringify(state.data, null, 2)
        }

        if (weekendStateCache && state.local === `arrayImg`) {
            weekendStateCache.arrayImg = JSON.stringify(state.data, null, 2)
        }

        return result ?? true
    } catch (error) {
        console.error(`Failed to save ${state?.local}:`, error)
        throw error
    }
})

ipcMain.handle(`RemoveFromstate`, (_event, request) => {
     
     
    return dbManage(request.where, request.adress)
})


ipcMain.handle(`img:add`, async () => {

    const result = await dialog.showOpenDialog(win, {
        title: `Selecionar imagem`,
        properties: [`openFile`],
        filters: [{
            name: `Imagens`,
            extensions: [`png`, `jpg`, `jpeg`, `gif`, `webp`, `bmp`, `avif`]
        }]
    })

    if (result.canceled || result.filePaths.length === 0) return null
    return pathToFileURL(result.filePaths[0]).href
})

async function downloadDocument(event, valueString) {
    if (typeof valueString !== `string` || !valueString.trim()) {
        throw new TypeError(`PDF title must be a non-empty string`)
    }

    const exportWindow = BrowserWindow.fromWebContents(event.sender)
    if (!exportWindow || exportWindow.isDestroyed()) {
        throw new Error(`The exporting window is no longer available`)
    }

    const result = await dialog.showSaveDialog(exportWindow, {
        title: "Salvar PDf" ,
        defaultPath: valueString,
        filters: [{ name: `Documento PDF`, extensions: [`pdf`] }]
    })

    if (result.canceled || !result.filePath) {
        return { canceled: true }
    }

    const outputPath = path.extname(result.filePath).toLowerCase() === `.pdf`
        ? result.filePath
        : `${result.filePath}.pdf`

    const pdf = await exportWindow.webContents.printToPDF({
        pageSize: `A4`,
        margins: { top: 0, bottom: 0, left: 0, right: 0 },
        printBackground: true,
        preferCSSPageSize: true
    })

    await writeFile(outputPath, pdf)
    return { canceled: false, filePath: outputPath }
}

async function saveDocumentImages(event) {
    const exportWindow = BrowserWindow.fromWebContents(event.sender)
    if (!exportWindow || exportWindow.isDestroyed()) {
        throw new Error(`The exporting window is no longer available`)
    }

    const result = await dialog.showOpenDialog(exportWindow, {
        title: `Selecionar pasta para salvar as imagens`,
        properties: [`openDirectory`, `createDirectory`]
    })
    if (result.canceled || result.filePaths.length === 0) {
        return { canceled: true }
    }

    const { webContents } = exportWindow
    const previousContentSize = exportWindow.getContentSize()
    const previousBounds = exportWindow.getBounds()
    const wasMaximized = exportWindow.isMaximized()
    const wasFullScreen = exportWindow.isFullScreen()
    let exportState
    const savedFiles = []

    try {
        exportState = await webContents.executeJavaScript(`(async () => {
            const images = [...document.querySelectorAll("#papers img[src]:not([src=''])")]
            await Promise.all([document.fonts.ready, ...images.map(image => image.decode())])

            const sheets = [...document.querySelectorAll("#papers > .a4")]
            if (sheets.length === 0) throw new Error("There are no sheets to export")

            const state = {
                hadExportMode: document.body.classList.contains("export-image"),
                captureTargets: sheets.map(sheet => sheet.classList.contains("capture-target"))
            }
            document.body.classList.add("export-image")
            sheets.forEach((sheet, index) => sheet.classList.toggle("capture-target", index === 0))

            const bounds = sheets[0].getBoundingClientRect()
            return {
                ...state,
                width: Math.ceil(bounds.width),
                height: Math.ceil(bounds.height),
                sheets: sheets.map(sheet => ({
                    captions: [...sheet.querySelectorAll("table caption")]
                        .map(caption => caption.textContent.trim())
                        .filter(Boolean)
                }))
            }
        })()`)

        const { width, height, sheets } = exportState
        if (height > 32767 || width > 32767) {
            throw new RangeError(`The sheet is too large to capture as a PNG`)
        }

        if (wasFullScreen) exportWindow.setFullScreen(false)
        if (wasMaximized) exportWindow.unmaximize()
        exportWindow.setContentSize(width, height)
        await webContents.executeJavaScript(`new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))`)

        for (let index = 0; index < sheets.length; index++) {
            await webContents.executeJavaScript(`(() => {
                const sheets = [...document.querySelectorAll("#papers > .a4")]
                sheets.forEach((sheet, sheetIndex) => {
                    sheet.classList.toggle("capture-target", sheetIndex === ${index})
                })
                return new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
            })()`)

            const image = await webContents.capturePage({ x: 0, y: 0, width, height })
            if (image.isEmpty()) {
                throw new Error(`Failed to capture sheet ${index + 1}`)
            }

            const captions = sheets[index].captions
            const label = captions.length === 0
                ? `Arranjo folha ${index + 1}`
                : captions.length === 1
                    ? `Arranjo de ${captions[0]}`
                    : `Arranjo de ${captions[0]}-${captions[captions.length - 1]}`
            const baseName = label
                .replace(/[<>:"/\\|?*\x00-\x1F]/g, `-`)
                .replace(/[. ]+$/g, ``)
                .slice(0, 150) || `Arranjo folha ${index + 1}`

            savedFiles.push(await writeUniqueImage(result.filePaths[0], baseName, image.toPNG()))
        }

        return { canceled: false, filePaths: savedFiles }
    } finally {
        if (!webContents.isDestroyed() && exportState) {
            await webContents.executeJavaScript(`(() => {
                document.body.classList.toggle("export-image", ${exportState.hadExportMode})
                const sheets = [...document.querySelectorAll("#papers > .a4")]
                const previousTargets = ${JSON.stringify(exportState.captureTargets)}
                sheets.forEach((sheet, index) => {
                    sheet.classList.toggle("capture-target", previousTargets[index] === true)
                })
            })()`).catch(error => {
                console.error(`Failed to restore the document after image export`, error)
            })
        }

        if (!exportWindow.isDestroyed()) {
            exportWindow.setContentSize(previousContentSize[0], previousContentSize[1])
            exportWindow.setBounds(previousBounds)
            if (wasMaximized) exportWindow.maximize()
            if (wasFullScreen) exportWindow.setFullScreen(true)
        }
    }
}

async function writeUniqueImage(directory, baseName, imageData) {
    for (let number = 1; ; number++) {
        const suffix = number === 1 ? `` : ` (${number})`
        const filePath = path.join(directory, `${baseName}${suffix}.png`)

        try {
            await writeFile(filePath, imageData, { flag: `wx` })
            return filePath
        } catch (error) {
            if (error.code !== `EEXIST`) throw error
        }
    }
}
ipcMain.handle(`download`, downloadDocument)

ipcMain.handle(`download:images`, saveDocumentImages)

app.whenReady().then(createWindow);

// Vibe Codado, funciona, mas ta muito feio e pouco legivel, bem vindo ao futuro.....