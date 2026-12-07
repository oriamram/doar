// Dates written in a letter ("ביום רביעי, 23 בדצמבר 2026 ... 17:30 התכנסות ... 19:00 סיום"),
// turned into events that can be put in the calendar with one tap. Only what is plainly
// written counts: a day with a month (in words or in numbers), and the hours near it.
// Pure functions, checked by scripts/check-kinds.ts.

import type { Invite } from './kinds'

const HE_MONTHS: Record<string, number> = {
  ינואר: 0, פברואר: 1, מרץ: 2, מרס: 2, אפריל: 3, מאי: 4, יוני: 5, יולי: 6, אוגוסט: 7, ספטמבר: 8, אוקטובר: 9, נובמבר: 10, דצמבר: 11,
}
const EN_MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']
const HE_MONTH = Object.keys(HE_MONTHS).join('|')
const EN_MONTH = 'jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?'

/** "23 בדצמבר 2026", "23 דצמבר", "ה־23 לדצמבר". */
const HE_DAY = new RegExp(`(?<![\\d.:/])(\\d{1,2})\\s*(?:ב|ל)?[־-]?\\s*(${HE_MONTH})(?:\\s*,?\\s*(\\d{4}))?`, 'g')
/** "December 23, 2026", "Dec 23rd". */
const EN_MONTH_DAY = new RegExp(`\\b(${EN_MONTH})\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b(?:,?\\s+(\\d{4}))?`, 'gi')
/** "23 December 2026", "23rd of Dec". */
const EN_DAY_MONTH = new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of\\s+)?(${EN_MONTH})\\b\\.?(?:,?\\s+(\\d{4}))?`, 'gi')
/** "23.12.2026", "23/12/26", "23.12". The day comes first, as written in Israel. */
const NUMERIC = /(?<![\d.,/:₪$€#])(\d{1,2})([./])(\d{1,2})(?:\2(\d{4}|\d{2}))?(?![\d/%]|[.,]\d|\s?(?:₪|ש"ח|ש״ח|%|\$|€))/g
/** Words just before a bare "23.12" that say it is a day. */
const DAY_WORDS = /(?:יום\s+\S+|בתאריך|תאריך|ב|ה|on|date)\s*[:,־-]?\s*$/i
/** "מחר", "היום": a day counted from the letter's own date, which counts only with an hour. */
const RELATIVE = /(?<![\p{L}])(מחר|היום|tomorrow|today)(?![\p{L}])/giu

/** An hour: "17:30", "בשעה 18", "7pm", "7:30 p.m.". */
const HOUR = /(?:(?<![\d:.])([01]?\d|2[0-3]):([0-5]\d)(?![\d:])(?:\s*(am|pm|a\.m\.|p\.m\.))?|בשעה\s+([01]?\d|2[0-3])(?![\d:.])|(?<![\d:.])(1[0-2]|0?\d)\s*(am|pm|a\.m\.|p\.m\.))/gi
/** Words beside an hour that make it the end. */
const ENDING = /(?<![\p{L}])(?:סיום|עד|נעילה|ending|ends|until|end)(?![\p{L}])/iu

/** Where it is: a labelled place, or "באולם / בקמפוס / במרכז ...". */
const PLACE = /(?:(?:מיקום|מקום|כתובת|location|venue|where)\s*:\s*|(?<![\p{L}])ב(?=(?:אולם|קמפוס|מרכז|בית|מתחם|רחוב|רח׳|רח'|דרך|כיכר|מלון|מוזיאון|ספריית|היכל)\s))([^\n.!?]{3,90})/iu

/**
 * The place written after a day. An address often runs on over a line or two ("באולם קנבר" /
 * "קמפוס האוניברסיטה, דרך האוניברסיטה 1, רעננה"): a short next line with a comma or a number
 * in it, and no hour, is still the address.
 */
function placeAfter(text: string): string {
  const hit = PLACE.exec(text)
  if (!hit) return ''
  let place = hit[1]!.trim()
  // "באולם הגדול" is "ב" + "האולם הגדול": the "ה" hides in the "ב", and the word after it says so.
  if (!hit[0].includes(':') && /^\S+\s+ה/.test(place)) place = `ה${place}`
  const rest = text.slice(hit.index + hit[0].length).split('\n')
  for (const line of rest.slice(1, 3)) {
    const next = line.trim()
    if (!next || next.length > 70 || /[.!?]/.test(next) || hoursIn(next).length || !/[,\d]/.test(next)) break
    place = `${place.replace(/[,;]\s*$/, '')}, ${next}`
  }
  return place.replace(/[,;]\s*$/, '')
}

type Found = { at: number; end: number; day: Date; written: boolean }

const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate())

/** The year a date with no year most likely means: this year's, unless it already passed. */
function yearFor(month: number, day: number, year: string | undefined, received: Date): number | null {
  if (year) return year.length === 2 ? 2000 + Number(year) : Number(year)
  const guess = new Date(received.getFullYear(), month, day)
  return guess.getTime() < received.getTime() - 7 * 86_400_000 ? received.getFullYear() + 1 : received.getFullYear()
}

function made(year: number | null, month: number, day: number): Date | null {
  if (year === null || month < 0 || month > 11 || day < 1 || day > 31) return null
  const date = new Date(year, month, day)
  return date.getMonth() === month ? date : null // "31 בפברואר" is no day
}

function daysIn(text: string, received: Date): Found[] {
  const found: Found[] = []
  const add = (at: number, end: number, day: Date | null, written = true) => {
    if (day && !found.some((other) => at < other.end && end > other.at)) found.push({ at, end, day, written })
  }
  for (const hit of text.matchAll(HE_DAY)) {
    const month = HE_MONTHS[hit[2]!]!
    add(hit.index, hit.index + hit[0].length, made(yearFor(month, Number(hit[1]), hit[3], received), month, Number(hit[1])))
  }
  for (const hit of text.matchAll(EN_MONTH_DAY)) {
    if (hit[1] === 'may') continue // "you may 2 ..." is not May
    const month = EN_MONTHS.indexOf(hit[1]!.slice(0, 3).toLowerCase())
    add(hit.index, hit.index + hit[0].length, made(yearFor(month, Number(hit[2]), hit[3], received), month, Number(hit[2])))
  }
  for (const hit of text.matchAll(EN_DAY_MONTH)) {
    if (hit[2] === 'may') continue
    const month = EN_MONTHS.indexOf(hit[2]!.slice(0, 3).toLowerCase())
    add(hit.index, hit.index + hit[0].length, made(yearFor(month, Number(hit[1]), hit[3], received), month, Number(hit[1])))
  }
  for (const hit of text.matchAll(NUMERIC)) {
    let [first, second] = [Number(hit[1]), Number(hit[3])]
    if (second > 12 && first <= 12) [first, second] = [second, first] // "12/23": an American letter
    const year = hit[4]
    // A bare "23.12" could be a price or a version; it counts when words or an hour say it is a day.
    if (!year && !DAY_WORDS.test(text.slice(Math.max(0, hit.index - 20), hit.index)) && !hourNear(text, hit.index + hit[0].length)) continue
    add(hit.index, hit.index + hit[0].length, made(yearFor(second - 1, first, year, received), second - 1, first))
  }
  for (const hit of text.matchAll(RELATIVE)) {
    const day = startOfDay(received)
    if (/מחר|tomorrow/i.test(hit[1]!)) day.setDate(day.getDate() + 1)
    add(hit.index, hit.index + hit[0].length, day, false)
  }
  return found.sort((a, b) => a.at - b.at)
}

type Hour = { at: number; end: number; minutes: number }

function hoursIn(text: string): Hour[] {
  const hours: Hour[] = []
  for (const hit of text.matchAll(HOUR)) {
    let hour = Number(hit[1] ?? hit[4] ?? hit[5])
    const minute = Number(hit[2] ?? 0)
    const half = (hit[3] ?? hit[6] ?? '').toLowerCase().replace(/\./g, '')
    if (half === 'pm' && hour < 12) hour += 12
    if (half === 'am' && hour === 12) hour = 0
    hours.push({ at: hit.index, end: hit.index + hit[0].length, minutes: hour * 60 + minute })
  }
  return hours
}

const hourNear = (text: string, from: number) => hoursIn(text.slice(from, from + 40)).length > 0

/** A short, tidy title from the letter's subject. */
const titleOf = (subject: string) => subject.replace(/^\s*(?:(?:re|fwd?|הע|השב)\s*:\s*)+/i, '').trim() || 'אירוע'

/**
 * The events a letter names, in the order they are written: up to three, none in the past.
 * A day with an hour near it (after it, or just before it) gets that hour, and an hour
 * marked as the end ("19:00 סיום", "17:30–19:00") ends it; a day with no hour is all day.
 */
export function datesIn(subject: string, text: string, received: Date, now = new Date()): Invite[] {
  const body = `${subject}\n${text}`.slice(0, 6000)
  const days = daysIn(body, received)
  const hours = hoursIn(body)
  const today = startOfDay(now).getTime()
  const events: Invite[] = []

  days.forEach((found, index) => {
    // The hours that belong to this day: after it, before the next day; or just before it.
    const until = Math.min(days[index + 1]?.at ?? Infinity, found.end + 300)
    const after = hours.filter((hour) => hour.at >= found.end && hour.at < until && !days.some((other) => hour.at >= other.at && hour.at < other.end))
    const before = hours.filter((hour) => hour.end <= found.at && hour.end > found.at - 40 && (index === 0 || hour.at >= days[index - 1]!.end))
    const near = after.length ? after : before
    const opening = near.find((hour) => !ENDING.test(body.slice(Math.max(0, hour.at - 6), hour.at)))
    if (!found.written && !opening) return // "today" with no hour is just a word

    const start = new Date(found.day)
    let end: Date | null = null
    if (opening) {
      start.setHours(Math.floor(opening.minutes / 60), opening.minutes % 60)
      const closing = near.find((hour) => {
        if (hour.at <= opening.at || hour.minutes <= opening.minutes) return false
        const between = body.slice(opening.end, hour.at)
        const beside = `${body.slice(Math.max(0, hour.at - 8), hour.at)} ${body.slice(hour.end, hour.end + 14)}`
        return /^\s*[-–—]\s*$/.test(between) || ENDING.test(beside)
      })
      if (closing) {
        end = new Date(found.day)
        end.setHours(Math.floor(closing.minutes / 60), closing.minutes % 60)
      }
    }
    if (startOfDay(start).getTime() < today) return
    if (start.getTime() - today > 2 * 366 * 86_400_000) return
    // A date with no hour on the very day the letter came is usually the letter's own date.
    if (!opening && startOfDay(start).getTime() === startOfDay(received).getTime()) return
    if (events.some((event) => event.start.getTime() === start.getTime() || (event.allDay && !opening && startOfDay(event.start).getTime() === startOfDay(start).getTime()))) return

    // The program: two hours or more after the day, each with the words that follow it.
    const agenda =
      after.length >= 2
        ? after.slice(0, 6).map((hour, at) => ({
            minutes: hour.minutes,
            text: body
              .slice(hour.end, Math.min(after[at + 1]?.at ?? Infinity, hour.end + 60))
              .split('\n')[0]!
              .replace(/^[\s:–—-]+/, '')
              .replace(/[\s,;]+$/, '')
              .trim(),
          }))
        : undefined

    const place = placeAfter(body.slice(found.end, found.end + 320))
    events.push({ title: titleOf(subject), start, end, allDay: !opening, location: place, organizer: '', cancelled: false, ...(agenda && agenda.every((row) => row.text) ? { agenda } : {}) })
  })
  // A day written once with its hour and once without is one event, the one with the hour.
  const timed = events.filter((event) => !event.allDay).map((event) => startOfDay(event.start).getTime())
  return events.filter((event) => !event.allDay || !timed.includes(event.start.getTime())).slice(0, 3)
}
