import fs from 'node:fs';
import path from 'node:path';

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
    if(!fs.existsSync(filePath) || fs.readFileSync(filePath, `utf-8`).trim() === ``){
        atomicWriteJson(filePath, [])
        return `[]`
    }

    const raw = fs.readFileSync(filePath, `utf-8`)
    try {
        const value = JSON.parse(raw)
        if(!Array.isArray(value)) throw new TypeError(`${filePath} must contain an array`)
        return raw
    } catch (error) {
        console.error(`Invalid JSON database ${filePath}:`, error)
        atomicWriteJson(filePath, [])
        return `[]`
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

    const datas = fs.readFileSync('DB/weekend_db/themes.json', 'utf8');
    const array = JSON.parse(datas)    
    return array[locator - 1]

}

//  dava pra ser uma função so, mas sabe como é ne....
function WeekendState(state,read){
    const filePath = `DB/weekend_db/weekendState.json`
    if(read) return readJsonArray(filePath)
    if(!Array.isArray(state)) throw new TypeError(`The weekend database must contain an array`)
    atomicWriteJson(filePath, state)
    return true
}

function handleMidweekState(content,read,updateExisting = false){

    const midweekState = JSON.parse(fs.readFileSync(`DB/midweek_db/sheetContent.json`, `utf-8`))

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

    fs.writeFileSync(`DB/midweek_db/sheetContent.json`, JSON.stringify(midweekState, null, 2), `utf-8`)
}

function removeMidweekState(date){

    const filePath = `DB/midweek_db/sheetContent.json`
    const midweekState = JSON.parse(fs.readFileSync(filePath, `utf-8`))
 
    const updatedState = midweekState.filter(item => item?.DETAILS?.date !== date)
    fs.writeFileSync(filePath, JSON.stringify(updatedState, null, 2), `utf-8`)
    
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

    const filePath = `DB/midweek_db/sheetContent.json`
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

    fs.writeFileSync(filePath, JSON.stringify(midweekState, null, 2), `utf-8`)
    return true
}

function removeNoMeetingDate(date){

    if (typeof date !== `string` || !date.trim()) {
        throw new TypeError(`The no-meeting date must be a non-empty string.`)
    }

    const filePath = `DB/midweek_db/sheetContent.json`
    const midweekState = JSON.parse(fs.readFileSync(filePath, `utf-8`))
    if (!Array.isArray(midweekState)) {
        throw new TypeError(`The midweek database must contain an array.`)
    }

    const updatedState = midweekState.filter(item => item?.nomeetingDate !== date)
    if (updatedState.length === midweekState.length) {
        return false
    }

    fs.writeFileSync(filePath, JSON.stringify(updatedState, null, 2), `utf-8`)
    return true
}


function ArrayImg(images,read){
    const filePath = 'DB/weekend_db/arrayImg.json'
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
    
    const filePath = `DB/midweek_db/namesDb.json`
    if (read) return JSON.parse(fs.readFileSync(filePath, `utf-8`))

    fs.writeFileSync(filePath, JSON.stringify(names, null, 2), `utf-8`)
}

function removeName(name) {

    const filePath = `DB/midweek_db/namesDb.json`
    const savedNames = JSON.parse(fs.readFileSync(filePath, `utf-8`))
    if (!Array.isArray(savedNames) || savedNames.some(savedName => typeof savedName !== `string`)) {
        throw new TypeError(`The names database must contain an array of strings`)
    }

    const updatedNames = savedNames.filter(savedName => savedName !== name)
    fs.writeFileSync(filePath, JSON.stringify(updatedNames, null, 2), `utf-8`)
    return updatedNames
}

 