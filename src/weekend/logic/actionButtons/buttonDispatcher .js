import { missingTR } from "../state_control/generalState.js";
import { details, updateElements_mark} from "../utilities.js";
import { addLine, exportDocument, removeclicked } from "./buttonActions.js";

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

        case "export-pdf":
            exportDocument()
        break

        // ---------------------------

    }
}