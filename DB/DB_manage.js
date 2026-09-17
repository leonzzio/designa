import fs from 'node:fs';

export function dbManage(look,locator){

    switch (look) {
        case "theme":
            return getTheme(locator)
    
        default:
            break;
    }


}

function getTheme(locator){

    const datas = fs.readFileSync('DB/weekend_db/themes.json', 'utf8');
    const array = JSON.parse(datas)    
    return array[locator - 1]

}