import { app } from 'electron';
import fs from 'node:fs';
import path from 'node:path';

const writableDatabaseFiles = {
    weekendState: path.join(`weekend_db`, `weekendState.json`),
    arrayImg: path.join(`weekend_db`, `arrayImg.json`),
    midweekState: path.join(`midweek_db`, `sheetContent.json`),
    names: path.join(`midweek_db`, `namesDb.json`)
}

function getWritableDatabaseFile(databaseName){
    const relativePath = writableDatabaseFiles[databaseName]
    if(!relativePath) throw new Error(`Unknown writable database: ${databaseName}`)

    const filePath = path.join(app.getPath(`userData`), `DB`, relativePath)
    if(fs.existsSync(filePath)) return filePath

    fs.mkdirSync(path.dirname(filePath), { recursive:true })

    const legacyPath = path.resolve(`DB`, relativePath)
    const bundledPath = path.join(import.meta.dirname, relativePath)
    const sourcePath = [legacyPath, bundledPath].find(candidate => fs.existsSync(candidate))
    if(!sourcePath){
        throw new Error(`Could not find a source file to initialize ${databaseName}: ${relativePath}`)
    }

    try {
        fs.copyFileSync(sourcePath, filePath, fs.constants.COPYFILE_EXCL)
    } catch (error) {
        if(error.code !== `EEXIST`) throw error
    }

    return filePath
}

function atomicWriteJson(filePath, value){
    fs.mkdirSync(path.dirname(filePath), { recursive:true })
    const temporaryPath = `${filePath}.${process.pid}.${Date.now()}.tmp`

    try {
        fs.writeFileSync(temporaryPath, JSON.stringify(value, null, 2), `utf-8`)
        fs.renameSync(temporaryPath, filePath)
    } catch (error) {
        if(fs.existsSync(temporaryPath)) fs.unlinkSync(temporaryPath)
        throw error
    }
}

function readJsonArray(filePath){
    if(!fs.existsSync(filePath)){
        atomicWriteJson(filePath, [])
        return `[]`
    }

    const raw = fs.readFileSync(filePath, `utf-8`)
    try {
        if(raw.trim() === ``) throw new SyntaxError(`${filePath} is empty`)
        const value = JSON.parse(raw)
        if(!Array.isArray(value)) throw new TypeError(`${filePath} must contain an array`)
        return raw
    } catch (error) {
        console.error(`Invalid JSON database ${filePath}:`, error)
        throw error
    }
}
 
export function dbManage(requirement,value,read,updateExisting){

    switch (requirement) {

        case "theme":
            return getTheme(value)

        case "weekendState":
            return WeekendState(value,read)

        case "midweekState":
            return handleMidweekState(value,read,updateExisting)

        case "midweekStateRemove":
            return removeMidweekState(value)

        case "midweekStateNoMeeting":
            return saveNoMeetingDate(value)

        case "midweekStateNoMeetingRemove":
            return removeNoMeetingDate(value)

        case "removeFromnames":
            return removeName(value)

        case "arrayImg":
            return ArrayImg(value,read)

        case "names":
            return saveNames(value,read)
    
        default:
            break;
    }
}

function getTheme(locator){

    const filePath = path.join(import.meta.dirname, `weekend_db`, `themes.json`)
    const datas = fs.readFileSync(filePath, `utf8`);
    const array = JSON.parse(datas)    
    return array[locator - 1]

}

//  dava pra ser uma função so, mas sabe como é ne....
function WeekendState(state,read){
    const filePath = getWritableDatabaseFile(`weekendState`)
    if(read) return readJsonArray(filePath)
    if(!Array.isArray(state)) throw new TypeError(`The weekend database must contain an array`)
    atomicWriteJson(filePath, state)
    return true
}

function handleMidweekState(content,read,updateExisting = false){

    const filePath = getWritableDatabaseFile(`midweekState`)
    const midweekState = JSON.parse(fs.readFileSync(filePath, `utf-8`))

    if(read) return midweekState

    const date = content?.DETAILS?.date
    if (typeof date !== `string` || !date.trim()) {
        throw new TypeError(`Midweek content must contain a date.`)
    }

    const noMeetingIndex = midweekState.findIndex(item => item?.nomeetingDate === date)
    const existingIndex = midweekState.findIndex(item => item?.DETAILS?.date === date)
    if (noMeetingIndex !== -1) {
        if (existingIndex !== -1) {
            midweekState[existingIndex] = content
        } else {
            midweekState[noMeetingIndex] = content
        }

        for (let index = midweekState.length - 1; index >= 0; index -= 1) {
            if (midweekState[index]?.nomeetingDate === date) {
                midweekState.splice(index, 1)
            }
        }
    } else if (existingIndex !== -1) {
        if (!updateExisting) return
        midweekState[existingIndex] = content
    } else {
        midweekState.push(content)
    }

    atomicWriteJson(filePath, midweekState)
}

function removeMidweekState(date){

    const filePath = getWritableDatabaseFile(`midweekState`)
    const midweekState = JSON.parse(fs.readFileSync(filePath, `utf-8`))
 
    const updatedState = midweekState.filter(item => item?.DETAILS?.date !== date)
    atomicWriteJson(filePath, updatedState)
    
}

function saveNoMeetingDate(value){

    const date = typeof value === `string` ? value : value?.date
    if (typeof date !== `string` || !date.trim()) {
        throw new TypeError(`The no-meeting date must be a non-empty string.`)
    }

    const position = typeof value === `object` ? value.posi : undefined
    const noMeeting = { nomeetingDate: date }
    if ((typeof position === `string` || typeof position === `number`)
        && String(position).trim()
        && Number.isFinite(Number(position))) {
        noMeeting.posi = String(position)
    }

    const filePath = getWritableDatabaseFile(`midweekState`)
    const midweekState = JSON.parse(fs.readFileSync(filePath, `utf-8`))
    if (!Array.isArray(midweekState)) {
        throw new TypeError(`The midweek database must contain an array.`)
    }

    if (midweekState.some(item => item?.nomeetingDate === date)) {
        return false
    }

    const existingIndex = midweekState.findIndex(item => item?.DETAILS?.date === date)
    if (existingIndex === -1) {
        midweekState.push(noMeeting)
    } else {
        midweekState.splice(existingIndex, 1, noMeeting)
    }

    atomicWriteJson(filePath, midweekState)
    return true
}

function removeNoMeetingDate(date){

    if (typeof date !== `string` || !date.trim()) {
        throw new TypeError(`The no-meeting date must be a non-empty string.`)
    }

    const filePath = getWritableDatabaseFile(`midweekState`)
    const midweekState = JSON.parse(fs.readFileSync(filePath, `utf-8`))
    if (!Array.isArray(midweekState)) {
        throw new TypeError(`The midweek database must contain an array.`)
    }

    const updatedState = midweekState.filter(item => item?.nomeetingDate !== date)
    if (updatedState.length === midweekState.length) {
        return false
    }

    atomicWriteJson(filePath, updatedState)
    return true
}


function ArrayImg(images,read){
    const filePath = getWritableDatabaseFile(`arrayImg`)
    if(read) return readJsonArray(filePath)

    if(
        !Array.isArray(images)
        || images.some(image =>
            !image
            || typeof image.img !== `string`
            || image.img.trim() === ``
            || !Number.isInteger(image.index)
            || image.index < 0
        )
    ){
        throw new TypeError(`Image references must contain an img string and a non-negative integer index`)
    }
    atomicWriteJson(filePath, images)
    return true
}

function saveNames(names,read) {
    
    const filePath = getWritableDatabaseFile(`names`)
    if (read) return JSON.parse(fs.readFileSync(filePath, `utf-8`))

    atomicWriteJson(filePath, names)
}

function removeName(name) {

    const filePath = getWritableDatabaseFile(`names`)
    const savedNames = JSON.parse(fs.readFileSync(filePath, `utf-8`))
    if (!Array.isArray(savedNames) || savedNames.some(savedName => typeof savedName !== `string`)) {
        throw new TypeError(`The names database must contain an array of strings`)
    }

    const updatedNames = savedNames.filter(savedName => savedName !== name)
    atomicWriteJson(filePath, updatedNames)
    return updatedNames
}

 