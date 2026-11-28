import fs from 'node:fs';
 
export function dbManage(requirement,value,read){

    switch (requirement) {

        case "theme":
            return getTheme(value)

        case "weekendState":
            return WeekendState(value,read)

        case "midweekState":
            return handleMidweekState(value,read)

        case "midweekStateRemove":
            return removeMidweekState(value)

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
    if(read) return fs.readFileSync('DB/weekend_db/weekendState.json',`utf-8`)
    fs.writeFileSync('DB/weekend_db/weekendState.json',JSON.stringify(state,null, 2),`utf-8`)
}

function handleMidweekState(content,read){

    const midweekState = JSON.parse(fs.readFileSync(`DB/midweek_db/sheetContent.json`, `utf-8`))

    if(read) return midweekState
    if (midweekState.some(item => item.DETAILS?.date === content.DETAILS.date)) return
    midweekState.push(content)
    
    fs.writeFileSync(`DB/midweek_db/sheetContent.json`, JSON.stringify(midweekState, null, 2), `utf-8`)
}

function removeMidweekState(date){

    const filePath = `DB/midweek_db/sheetContent.json`
    const midweekState = JSON.parse(fs.readFileSync(filePath, `utf-8`))
 
    const updatedState = midweekState.filter(item => item?.DETAILS?.date !== date)
    fs.writeFileSync(filePath, JSON.stringify(updatedState, null, 2), `utf-8`)
    
}

function ArrayImg(images,read){
    const filePath = 'DB/weekend_db/arrayImg.json'
    if(read){
        if(!fs.existsSync(filePath) || fs.readFileSync(filePath,`utf-8`).trim() === ``){
            fs.writeFileSync(filePath,`[]`,`utf-8`)
        }
        return fs.readFileSync(filePath,`utf-8`)
    }

    // if(!Array.isArray(images) || images.some(image =>
    //     !image
    //     || typeof image.img !== `string`
    //     || image.img.trim() === ``
    //     || !Number.isInteger(image.index)
    //     || image.index < 0
    // )){
    //     throw new TypeError(`Image references must contain an img string and a non-negative integer index`)
    // }

    fs.writeFileSync(filePath,JSON.stringify(images,null, 2),`utf-8`)
}

function saveNames(names,read) {
    
    const filePath = `DB/midweek_db/namesDb.json`
    if (read) return JSON.parse(fs.readFileSync(filePath, `utf-8`))

    fs.writeFileSync(filePath, JSON.stringify(names, null, 2), `utf-8`)
}

function removeName(name) {
    if (typeof name !== `string`) {
        throw new TypeError(`Name to remove must be a string`)
    }

    const filePath = `DB/midweek_db/namesDb.json`
    const savedNames = JSON.parse(fs.readFileSync(filePath, `utf-8`))
    if (!Array.isArray(savedNames) || savedNames.some(savedName => typeof savedName !== `string`)) {
        throw new TypeError(`The names database must contain an array of strings`)
    }

    const updatedNames = savedNames.filter(savedName => savedName !== name)
    fs.writeFileSync(filePath, JSON.stringify(updatedNames, null, 2), `utf-8`)
    return updatedNames
}

// Descubra pq a requisição não ta chegando aqui