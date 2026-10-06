import fs from 'node:fs';

export function dbManage(requirement,value,read){

    switch (requirement) {

        case "theme":
            return getTheme(value)

        case "weekendState":
            return WeekendState(value,read)
    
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

// Descubra pq a requisição não ta chegando aqui