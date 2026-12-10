import { app, BrowserWindow, ipcMain, dialog, Menu } from 'electron';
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
    Menu.setApplicationMenu(null);
    win = new BrowserWindow({
    width: 800,
    height: 600,
    titleBarStyle: 'hidden',
    ...(process.platform !== 'darwin' ? { titleBarOverlay: true } : {}),
    webPreferences:{
        devTools: true,
        nodeIntegration: false,
        contextIsolation: true,
        preload: path.join(import.meta.dirname,'preload.js')
    }
    }); 
    win.maximize();
    win.webContents.on('before-input-event', (event, input) => {
        if (input.type === 'keyDown' && input.control && input.shift && input.key.toLowerCase() === 'i') {
            event.preventDefault();
            win.webContents.toggleDevTools();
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

ipcMain.handle(`download`, downloadDocument)

app.whenReady().then(createWindow);

// Vibe Codado, funciona, mas ta muito feio e pouco legivel, bem vindo ao futuro.....