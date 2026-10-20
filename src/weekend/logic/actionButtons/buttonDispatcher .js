import { missingTR } from "../state_control/generalState.js";
import { details, updateElements_mark} from "../utilities.js";
import { addLine, removeclicked, scale } from "./buttonActions.js";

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
            console.log(` ok`)
        break

        case "img-option":
            console.log(` ok`)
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



