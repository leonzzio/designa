import { TablesState_tools } from "../state_control/tableState_control.js";
import { details } from "../utilities.js";

export async function FindTheme(locator,spot){
  
  let theme;
  try {
    theme = await window.search.theme(locator)
    inject(theme,spot)
  }
  catch(err){return}  

}

function inject(theme,spot){

  if(!theme || theme == "(Indisponível)") return showAlert()
  spot.textContent = theme
  TablesState_tools.updateSlot(spot,theme)   

}

function showAlert(){

  details(`themeErro`)

  setTimeout(() => {
    details()
  }, 5000);

}
