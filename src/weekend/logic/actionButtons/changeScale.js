
let currentScale = 1;
export function scale(value){

    const main = document.querySelector(`main`)

    const op = value == "+"? 1 : -1    
    const newScale = Math.round((currentScale + (op * 0.1)) * 10) / 10

    // define the max and min value
    if(newScale > 1.3 || newScale < 0.8) return
    currentScale = newScale

    main.style.setProperty("--scale", newScale)

}