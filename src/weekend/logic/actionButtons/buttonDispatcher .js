import { missingTR } from "../state_control/generalState.js";
import { details, updateElements_mark} from "../utilities.js";
import { addLine, exportDocument, removeclicked, scale } from "./buttonActions.js";

export function dispatcher (path,clicked){

    switch(path){

        // this 4 is for the remove and add buttons

        case "Table_remove": 
            updateElements_mark(`remove`,`add`)
            details(`remove`)
        break;

        case "Table_addLine":
            updateElements_mark(`addLine`,`add`,missingTR())
            details(`addLine`)
        break;        

        case "remove":
            removeclicked(clicked)
        break;
      
        case "addLine":
            addLine(clicked)
        break;

        // ---------------------------

        case "pdf-option":
            exportDocument(`pdf`)
        break

        case "img-option":
            exportDocument(`img`)
        break

        case "download":
            details(`download`)
        break

        // ---------------------------

        case "scale_up":
            scale("+",clicked)
        break;

        case "scale_down":
            scale("-",clicked)
        break;
    }
}



// aparentemente o sistema para exporta como pdf e img fuincionam
// so que ainda falta testar com imgs nas folhas, no caso do pdf
// e para salvar como imagem é melhor eu tentar salvar varias imagens uma de cada folha
// descubra se o electron da essa opção ou se tem alguma forma de fazer isso

// peça tambem para que ele adicione pdf ou img na descrição dependendo da natureza do arquivo
//  e adicionar quais meses são abrangidos tipo - designações pdf janeiro-março
// e coisas assim