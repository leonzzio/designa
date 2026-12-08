import axios from "axios";
import * as cheerio from "cheerio";

const monthsData = {}
const weeksData = {}

export async function buscarEProcessar(url,way) {
    const resposta = await axios.get(url);
    return manipularResposta(resposta.data,way);
}

export async function getweeks(month, year) {
    const monthTitle = getMonthTitle(month, year)
    const monthHref = monthsData[monthTitle]
    if (!monthHref) {
       throw new Error(`Could not find a workbook link for "${monthTitle}".`)
    }

    const url = new URL(monthHref, `https://www.jw.org/`).href
    const weeks = await buscarEProcessar(url, `Weeks`)
    return weeks
}

export function pushContent(date){

    if (typeof date.W !== `string`) {
       throw new TypeError(`Expected the selected week to be a string.`)
    }

    const href = weeksData[date.W]
    if (!href) {
       throw new Error(`No content link found for "${date.W}".`)
    }

    const url = new URL(href, `https://www.jw.org/`).href
    return buscarEProcessar(url, `content`)

}

function getMonthTitle(month, year) {
    return `${month} de ${year}`.replace(/\s+/g, ` `).trim()
}

function manipularResposta(html,way){

    const $ = cheerio.load(html);

    if(way == "months") return pushMonths($)
    if(way == "Weeks") return pushWeeks($)
    if(way == "content") return extractContent($)
}

function extractContent($) {

    const content = {
        "DETAILS": {
            "date":$("header h1").first().text().replace(/\s+/g, ` `).trim(),
            "Cânticos": $("a").filter(function (){ return $(this).text().replace(/\s+/g, ` `).trim().includes(`Cântico`)}).map(function () {
                return $(this).text().replace(/\s+/g, ` `).trim()}).get(),
        },

        "TESOUROS DA PALAVRA DE DEUS": (() => {
            const heading = $("div.bodyTxt > div.dc-bleedToArticleEdge > h3").first()
            const fallbackHeading = $("div.bodyTxt > h3").first()
            return (heading.length ? heading : fallbackHeading).text().replace(/\s+/g, ` `).trim().slice(3)
        })(),
        "FAÇA SEU MELHOR NO MINISTÉRIO":$("div.dc-icon--wheat").nextUntil("div.dc-icon--sheep", "h3").map(function () {
            return $(this).text().replace(/\s+/g, ` `).trim().slice(3)}).get(),

        "NOSSA VIDA CRISTÃ": (() => {
            const headings = []
            $("div.dc-icon--sheep").nextAll("h3").each(function () {
                const heading = $(this).text().replace(/\s+/g, ` `).trim()
                if (heading.includes(`Estudo bíblico de congregação`) || heading.includes(`Comentários`)) return false
                headings.push(heading.slice(3))
            })
            return headings
        })()
    } 
    
    return content
}

function pushMonths($) {
    for (const month of Object.keys(monthsData)) {
       delete monthsData[month]
    }

    $("div.synopsis.publication").slice(0, 5).each(function () {
       const monthLink = $(this).find(`div.publicationDesc h3 > a`).first()
       const month = monthLink.text().replace(/\s+/g, ` `).trim()
       const href = monthLink.attr(`href`)
       if (!month || !href) {
           throw new Error(`A workbook month is missing its title or href.`)
       }

       monthsData[month] = href
    });
    return Object.keys(monthsData).reverse()
}

function pushWeeks($){
    const weeks = []

    $(`div.toc.cms-clearfix h2`).each(function () {
       const weekLink = $(this).find(`a`).first()
       const week = weekLink.text().replace(/\s+/g, ` `).trim()
       if (week.includes(`Programação de leitura da Bíblia para a Celebração`)) return

       const href = weekLink.attr(`href`)
       if (!week || !href) {
           throw new Error(`A workbook week is missing its title or href.`)
       }

       weeks.push(week)

       if (!Object.hasOwn(weeksData, week)) {
           weeksData[week] = href
       }
    })

    return weeks
}
