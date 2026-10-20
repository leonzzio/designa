import fs from 'node:fs';

export function dbManage(requirement,value,read){

    switch (requirement) {

        case "theme":
            return getTheme(value)

        case "weekendState":
            return WeekendState(value,read)

        case "arrayImg":
            return ArrayImg(value,read)
    
        default:
            break;
    }


}

function getTheme(locator){

    const datas = fs.readFileSync('DB/weekend_db/themes.json', 'utf8');
    const array = JSON.parse(datas)    
    return array[locator - 1]

}

function WeekendState(state,read){

    if(read) return fs.readFileSync('DB/weekend_db/weekendState.json',`utf-8`)
    fs.writeFileSync('DB/weekend_db/weekendState.json',JSON.stringify(state,null, 2),`utf-8`)
}

function ArrayImg(images,read){
    const filePath = 'DB/weekend_db/arrayImg.json'
    if(read){
        if(!fs.existsSync(filePath) || fs.readFileSync(filePath,`utf-8`).trim() === ``){
            fs.writeFileSync(filePath,`[]`,`utf-8`)
        }
        return fs.readFileSync(filePath,`utf-8`)
    }

    if(!Array.isArray(images) || images.some(image =>
        !image
        || typeof image.img !== `string`
        || image.img.trim() === ``
        || !Number.isInteger(image.index)
        || image.index < 0
    )){
        throw new TypeError(`Image references must contain an img string and a non-negative integer index`)
    }

    fs.writeFileSync(filePath,JSON.stringify(images,null, 2),`utf-8`)
}

// Descubra pq a requisição não ta chegando aqui