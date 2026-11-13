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
    console.log(monthsData, weeksData)
    return weeks
}

export function pushContent(date) {
    if (typeof date.W !== `string`) {
       throw new TypeError(`Expected the selected week to be a string.`)
    }

    const href = weeksData[date.W]
    if (!href) {
       throw new Error(`No content link found for "${date.W}".`)
    }

    const url = new URL(href, `https://www.jw.org/`).href
    console.log(url)
}

function getMonthTitle(month, year) {
    return `${month} de ${year}`.replace(/\s+/g, ` `).trim()
}

function manipularResposta(html,way){

    const $ = cheerio.load(html);

    if(way == "months") return pushMonths($)
    if(way == "Weeks") return pushWeeks($)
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
    for (const week of Object.keys(weeksData)) {
       delete weeksData[week]
    }

    $(`div.toc.cms-clearfix h2`).each(function () {
       const weekLink = $(this).find(`a`).first()
       const week = weekLink.text().replace(/\s+/g, ` `).trim()
       const href = weekLink.attr(`href`)
       if (!week || !href) {
           throw new Error(`A workbook week is missing its title or href.`)
       }

       weeksData[week] = href
    })

    return Object.keys(weeksData)
}
