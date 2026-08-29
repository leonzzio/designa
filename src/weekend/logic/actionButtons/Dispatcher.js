import { requiringTR } from "../state_control/generalState.js";
import { markElements } from "../utilities.js";
import {addLine, removeclicked } from "./remove_add.js";

export function Actionprocess(action,clicked){

    switch(action){

        // this 4 is for the remove and add buttons

        case "editingTable_remove":
            markElements(`remove`,`add`)
        break;

        case "remove":
            removeclicked(clicked)
        break;

        case "editingTable_addLine":
            markElements(`addLine`,`add`,requiringTR())
        break;        

        case "addLine":
            addLine(clicked)
        break;

        // ---------------------------

    }
}

