
export function Template_Manage(query){

    return document.querySelector(`template`).content
    .querySelector(`${query}`).cloneNode(true)

}

// -----------------------------------------