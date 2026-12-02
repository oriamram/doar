// How to leave a mailing list, from what its letter says. A list names its ways out in
// the List-Unsubscribe header (a "one click" address, an email, a page); many Israeli
// senders name none and only put "להסרה לחצו כאן" at the foot of the letter. Pure
// functions, checked by scripts/check-kinds.ts.

/** The ways out of a list, best first: one click (from the server), an email, a page to open. */
export type WayOut = {
  /** The header's web address (https only), which the server may call for "one click". */
  url?: string
  /** The header's email address, with its subject and body after "?". */
  mailto?: string
  /** The list promises that one request to `url` takes you off, with no page to fill in. */
  oneClick?: boolean
  /** A page where a person can leave: the header's address, or the link at the letter's foot. */
  page?: string
}

/**
 * Words that say "leave this list". "למען הסר ספק" ("to remove any doubt") is not one,
 * nor is "הסרת" in "הסרת המוצר".
 */
const LEAVE =
  /(?:^|[^\p{L}])(?:ל?הסרה|הסר(?:ו|ני)?(?![\p{L}])(?!\s+ספק)|(?:ל?ביטול|לבטל)\s+(?:את\s+)?ה?(?:הרשמה|מנוי|דיוור|רישום)|(?:להפסיק|הפסקת|להפסקת)\s+(?:לקבל|ה?דיוור|קבלת)|לא\s+(?:מעוניינ\S*|רוצה)\s+לקבל|unsubscribe|opt[\s-]?out|manage\s+(?:your\s+)?(?:e-?mail\s+)?(?:preferences|subscriptions?)|email\s+preferences)/iu

/** A link whose own words are just "here" or "click here": the words before it say what it is. */
const HERE = /^(?:(?:ללחוץ|לחצו|לחצי|לחץ|הקליקו|click)\s+)?(?:כאן|here|פה)[.!:]?$/i

/** An address in a link that is itself about leaving. */
const LEAVE_HREF = /unsubscribe|opt-?out|optout|\/remove\b|removeme|\/unsub\b/i

const decode = (text: string) =>
  text
    .replace(/&nbsp;|&#160;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
const plain = (html: string) => decode(html.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim()
const web = (href: string) => (/^https?:\/\//i.test(href) ? href : null)

/** The removal link at a letter's foot, when its words (or the words just before it) say so. */
export function footLink(html: string, text = ''): string | null {
  let found: string | null = null
  const anchor = /<a\b([^>]*)>([\s\S]*?)<\/a>/gi
  for (let hit = anchor.exec(html); hit; hit = anchor.exec(html)) {
    const href = decode(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i.exec(hit[1]!)?.slice(1).find(Boolean) ?? '').trim()
    if (!web(href)) continue
    const words = plain(hit[2]!)
    // A long link is a whole block of the letter, not the small one at its foot.
    if (words.length > 80) continue
    const before = plain(html.slice(Math.max(0, hit.index - 240), hit.index)).slice(-60)
    if (LEAVE.test(words) || (HERE.test(words) && LEAVE.test(before)) || (!words && LEAVE_HREF.test(href)) || (LEAVE_HREF.test(href) && LEAVE.test(before))) {
      found = href // The last one: removal links sit at the foot.
    }
  }
  if (found) return found
  // A letter in plain text: "להסרה: https://…".
  const written = /(?:ל?הסרה|unsubscribe|opt[\s-]?out)[^\n]{0,40}?(https?:\/\/[^\s<>"]+)/i.exec(text)
  return written?.[1] ?? null
}

/** Every way out a letter offers, or undefined when it offers none. */
export function wayOut(list: string, post: string, html: string, text: string): WayOut | undefined {
  const url = /<(https:\/\/[^>\s]+)>/i.exec(list)?.[1]
  const mailto = /<mailto:([^>\s]+)>/i.exec(list)?.[1]
  const oneClick = !!url && /one-click/i.test(post)
  const page = url ?? /<(http:\/\/[^>\s]+)>/i.exec(list)?.[1] ?? footLink(html, text) ?? undefined
  if (!url && !mailto && !page) return undefined
  return { url, mailto, oneClick, page }
}
