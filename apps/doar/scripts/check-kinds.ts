// Checks how Doar tells kinds of mail apart (src/lib/kinds.ts): codes, parcels, receipts,
// invitations and leaflets, and the look-alikes that must stay plain letters.
//
//   node --experimental-strip-types scripts/check-kinds.ts

import { hebrewDate, hebrewNumber } from '../src/lib/format.ts'
import { footLink, wayOut } from '../src/lib/unsubscribe.ts'
import { datesIn } from '../src/lib/dates.ts'
import { calendarLink, findAmount, formatAmount, isFresh, orderOf, parcelLetters, parseInvite, shapeOf, shopWords, type Facts } from '../src/lib/kinds.ts'

let failed = false
function check(name: string, got: unknown, want: unknown) {
  const ok = JSON.stringify(got) === JSON.stringify(want)
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : `  (got ${JSON.stringify(got)}, wanted ${JSON.stringify(want)})`}`)
  if (!ok) failed = true
}

const kind = (subject: string, text = '', more: Partial<Facts> = {}) => shapeOf({ subject, text, ...more }).kind
const shape = (subject: string, text = '', more: Partial<Facts> = {}) => shapeOf({ subject, text, ...more })

// ---------- Codes ----------

check('a code is a code', shape('קוד האימות שלך: 482913', 'שלום, קוד האימות שלך לכניסה לחשבון הוא 482913.'), { kind: 'code', code: '482913' })
check('an English code', shape('Your verification code', 'Your verification code is 482 913. It expires in 10 minutes.'), { kind: 'code', code: '482913' })
check("a shop's coupon code is a leaflet", kind('Use code 482913 for 20% off', 'Only this week.', { promotion: true, bulk: true }), 'leaflet')
check('a code from a mailing list is still a code', kind('קוד האימות שלך: 482913', '', { bulk: true }), 'code')

// ---------- Parcels ----------

check(
  'a parcel waiting for pick-up',
  shape('החבילה שלך ממתינה לאיסוף', 'שלום, חבילה מספר RR123456789IL הגיעה לנקודת האיסוף: דואר שכונתי, רחוב הגפן 12.'),
  { kind: 'parcel', number: 'RR123456789IL', status: 'ready' },
)
check('a parcel on its way, in English', shape('Your package is on its way', 'Tracking number: 7712345678. Expected on Monday.'), { kind: 'parcel', number: '7712345678', status: 'way' })
check('an order that shipped', shape('Your order has shipped', 'It left our warehouse today.'), { kind: 'parcel', number: null, status: 'way' })
check('a delivered parcel', shape('המשלוח שלך נמסר', 'המשלוח נמסר היום בשעה 14:20.').kind === 'parcel' && shape('המשלוח שלך נמסר', '').kind, 'parcel')
check('its status is "delivered"', shape('המשלוח שלך נמסר', ''), { kind: 'parcel', number: null, status: 'delivered' })
check('a delayed parcel', shape('עדכון משלוח: עיכוב במסירה', 'מספר מעקב: LP00412345678901'), { kind: 'parcel', number: 'LP00412345678901', status: 'problem' })
check('a UPS number by its form', shape('Delivery update', 'Your parcel 1Z999AA10123456784 is out for delivery.'), { kind: 'parcel', number: '1Z999AA10123456784', status: 'way' })
check('a tracking number alone, with words about a delivery', kind('עדכון מהחנות', 'החבילה RR123456789IL יצאה מהמחסן.'), 'parcel')
check('"free shipping" in a promotion is a leaflet', kind('משלוח חינם על כל האתר', 'המשלוח שלך עלינו עד יום שישי.', { promotion: true }), 'leaflet')
check('an order that was received is not a parcel', kind('ההזמנה שלך התקבלה', 'נעדכן אותך כשהיא תישלח.'), 'letter')
check('a friend writing about a parcel is a letter', kind('שכחתי אצלך משהו', 'אפשר לשלוח לי את זה בחבילה? תודה!'), 'letter')
check('a letter that mentions a flight number is a letter', kind('פרטי הטיסה', 'טיסה LY315 ממריאה ב־10:40, שער B4.'), 'letter')

// ---------- Receipts ----------

const bookshop = 'תודה שקנית בחנות הספרים. הזמנה 10482 רומן בכריכה רכה: 89.00 ₪ סימנייה: 12.00 ₪ משלוח: 27.00 ₪ סה״כ לתשלום: 128.00 ₪ החיוב בוצע בכרטיס המסתיים ב־4417.'
check('a receipt, with its total', shape('קבלה על הזמנה 10482', bookshop), { kind: 'receipt', amount: { value: 128, currency: '₪' } })
check('a monthly invoice', shape('חשבונית לחודש אוקטובר', 'סכום לתשלום: 342.50 ₪ עד 25.11.2026'), { kind: 'receipt', amount: { value: 342.5, currency: '₪' } })
check('a receipt in English', shape('Your receipt from Example Store', 'Subtotal: $40.00 Shipping: $5.00 Total: $45.00'), { kind: 'receipt', amount: { value: 45, currency: '$' } })
check('a receipt with no sum in its first words', shape('קבלה מספר 5521', 'מצורפת הקבלה עבור התשלום.'), { kind: 'receipt', amount: null })
check('an order confirmation with a sum', shape('אישור הזמנה 7781', 'תודה. סה"כ: 1,249.90 ש"ח'), { kind: 'receipt', amount: { value: 1249.9, currency: '₪' } })
check('an order confirmation with no sum is a letter', kind('אישור הזמנה', 'נשמח לראותך ביום חמישי בשעה 20:00.'), 'letter')
check('"the order was received" is not a receipt', kind('ההזמנה התקבלה במערכת', 'נחזור אליך בהקדם.'), 'letter')
check('a sale that names a price is a leaflet', kind('קבלו 50 ₪ מתנה', 'רק היום.', { promotion: true }), 'leaflet')
check('a friend asking about a receipt… is still a receipt by its subject', kind('הקבלה מהמסעדה', 'שילמנו 420 ₪, נתחלק?'), 'receipt')
check('"reception" is not a receipt', kind('Reception at the embassy', 'You are invited.'), 'letter')

check('the total wins over the largest line', findAmount('Item A: $300.00 Discount: -$280.00 Total: $20.00'), { value: 20, currency: '$' })
check('with no "total", the largest sum', findAmount('קפה 12 ₪, מאפה 18 ₪, ארוחה 64 ₪'), { value: 64, currency: '₪' })
check('thousands with commas', findAmount('סך הכל 48,500 ש״ח'), { value: 48500, currency: '₪' })
check('a percentage is not money', findAmount('50% הנחה על הכל'), null)
check('"tennis 50" is not fifty shekels', findAmount('tennis 50 at the club'), null)
check('a year is not money', findAmount('בתוקף עד 30.11.2026'), null)
check('a year just before a sign is not the sum (an app store renewal)', findAmount('iCloud+ with 200 GB of storage (Monthly) Renews 9 November 2026 ₪11.90 Billing and Payment'), { value: 11.9, currency: '₪' })
check('kronur, with the total after its fees', findAmount('Price 795 kr Transaction fee 89 kr Thereof VAT 24% 17 kr VAT total: 17 kr Total: 884 kr'), { value: 884, currency: 'kr' })
check('a currency code in capitals', findAmount('Price\n795 ISK *'), { value: 795, currency: 'ISK' })
check('the same letters in small type are a word', findAmount('give it 300 try, or 20 ron'), null)
check('a code before the number', findAmount('Total CHF 45.50'), { value: 45.5, currency: 'CHF' })
check('a dot can divide thousands', findAmount('Samtals: 12.500 kr.'), { value: 12500, currency: 'kr' })
check('a comma can mark the cents', findAmount('Summe: 1.249,90 €'), { value: 1249.9, currency: '€' })
check('twelve and a half', findAmount('Total: 12,5 €'), { value: 12.5, currency: '€' })
check('a number with three decimals is thousands, not cents', findAmount('סה"כ 1.234 ₪'), { value: 1234, currency: '₪' })
check('dollars in a Hebrew sentence', findAmount('שולם 40 דולר'), { value: 40, currency: '$' })
check('"25 krona" is not kronur', findAmount('room 25 krona street'), null)
check('a receipt from abroad', shape('P2 - Receipt', 'Payment #10000001 P2 Price 795 ISK *'), { kind: 'receipt', amount: { value: 795, currency: 'ISK' } })
check('shekels are written after the number', formatAmount({ value: 128, currency: '₪' }), '128.00 ₪')
check('a word currency stands after the number, read left to right', formatAmount({ value: 884, currency: 'kr' }), '\u2066884 kr\u2069')
check('and shows cents only when there are some', formatAmount({ value: 12.5, currency: 'CHF' }), '\u206612.50 CHF\u2069')
check('yen have no cents', formatAmount({ value: 1200, currency: '¥' }), '¥1,200')
check('dollars before it', formatAmount({ value: 1249.9, currency: '$' }), '$1,249.90')

// ---------- Invitations ----------

check('a calendar invitation by its part', kind('ישיבת צוות', 'מזמין אתכם לישיבה.', { calendar: true }), 'invitation')
check('a calendar invitation by its subject', kind('הזמנה: ישיבת צוות @ יום ג׳ 17 בנוב׳ 2026 10:00', ''), 'invitation')
check('an English invitation', kind('Invitation: Weekly sync @ Tue Nov 17, 2026 10am - 11am (IST)', ''), 'invitation')
check('"an invitation to a sale" in a promotion is a leaflet', kind('הזמנה: אירוע מכירות @ הקניון', '', { promotion: true }), 'leaflet')
check('"הזמנה:" with no time after it is a letter', kind('הזמנה: אירוע מכירות מיוחד', ''), 'letter')
check('a letter that says "invitation" inside is a letter', kind('לגבי ההזמנה לחתונה', 'קיבלתם את ההזמנה?'), 'letter')

// ---------- Leaflets, letters, and corrections ----------

check('mail from a list is a leaflet', kind('השבועון הטכנולוגי: גיליון 212', 'השבוע: שבבים חדשים.', { bulk: true }), 'leaflet')
check('a promotion is a leaflet', kind('מבצעי סוף העונה', 'עד 50% על הכל', { promotion: true }), 'leaflet')
check('a plain letter is a letter', kind('אישור פגישה ביום שלישי', 'רציתי לוודא שיום שלישי ב־10:00 עדיין מתאים לך.'), 'letter')
check('what I wrote myself is a letter', kind('קבלה על התשלום', 'מצרף קבלה. סה״כ 300 ₪', { outgoing: true }), 'letter')
check('"not a code" is remembered', kind('קוד האימות שלך: 482913', '', { not: ['code'] }), 'letter')
check('"not a parcel" falls through to the next kind', kind('החבילה שלך ממתינה לאיסוף', '', { not: ['parcel'], bulk: true }), 'leaflet')
check('"not a leaflet" makes it a letter', kind('סיכום שבועי', '', { bulk: true, not: ['leaflet'] }), 'letter')

const now = Date.parse('2026-11-13T12:00:00Z')
check('a code three minutes old is fresh', isFresh('2026-11-13T11:57:00Z', now), true)
check('a code twenty minutes old is not', isFresh('2026-11-13T11:40:00Z', now), false)

// ---------- Reading a calendar file ----------

const ics = [
  'BEGIN:VCALENDAR',
  'METHOD:REQUEST',
  'BEGIN:VEVENT',
  'DTSTART:20261117T080000Z',
  'DTEND:20261117T090000Z',
  'SUMMARY:ישיבת צוות\\, שבועית',
  'LOCATION:חדר ישיבות 2',
  'ORGANIZER;CN=רועי שגב:mailto:roi@segev-team.example',
  'DESCRIPTION:שורה ארוכה שנשברת',
  ' באמצע',
  'BEGIN:VALARM',
  'TRIGGER:-PT10M',
  'END:VALARM',
  'END:VEVENT',
  'END:VCALENDAR',
].join('\r\n')
const invite = parseInvite(ics)
check('an event is read', invite && [invite.title, invite.location, invite.organizer, invite.allDay, invite.cancelled], ['ישיבת צוות, שבועית', 'חדר ישיבות 2', 'רועי שגב', false, false])
check('its start is the right instant', invite?.start.toISOString(), '2026-11-17T08:00:00.000Z')
check('its end too', invite?.end?.toISOString(), '2026-11-17T09:00:00.000Z')

const zonedIcs = 'BEGIN:VEVENT\r\nDTSTART;TZID=Asia/Jerusalem:20261117T100000\r\nDTEND;TZID=Asia/Jerusalem:20261117T110000\r\nSUMMARY:Sync\r\nEND:VEVENT'
check('a time in a named zone (winter, UTC+2)', parseInvite(zonedIcs)?.start.toISOString(), '2026-11-17T08:00:00.000Z')
const summerIcs = 'BEGIN:VEVENT\r\nDTSTART;TZID=Asia/Jerusalem:20260714T100000\r\nSUMMARY:Sync\r\nEND:VEVENT'
check('the same zone in summer (UTC+3)', parseInvite(summerIcs)?.start.toISOString(), '2026-07-14T07:00:00.000Z')
const dayIcs = 'BEGIN:VEVENT\r\nDTSTART;VALUE=DATE:20261120\r\nDTEND;VALUE=DATE:20261121\r\nSUMMARY:יום הולדת\r\nEND:VEVENT'
const wholeDay = parseInvite(dayIcs)
check('a whole-day event', wholeDay && [wholeDay.allDay, wholeDay.start.getFullYear(), wholeDay.start.getMonth(), wholeDay.start.getDate()], [true, 2026, 10, 20])
check('a cancelled event', parseInvite('METHOD:CANCEL\r\nBEGIN:VEVENT\r\nDTSTART:20261117T080000Z\r\nSTATUS:CANCELLED\r\nEND:VEVENT')?.cancelled, true)
check('a file with no event', parseInvite('BEGIN:VCALENDAR\r\nEND:VCALENDAR'), null)
check('an event with no start', parseInvite('BEGIN:VEVENT\r\nSUMMARY:x\r\nEND:VEVENT'), null)

const link = invite ? new URL(calendarLink(invite)) : null
check('the calendar link carries the event', link && [link.host, link.searchParams.get('action'), link.searchParams.get('text'), link.searchParams.get('dates'), link.searchParams.get('location')], [
  'calendar.google.com',
  'TEMPLATE',
  'ישיבת צוות, שבועית',
  '20261117T080000Z/20261117T090000Z',
  'חדר ישיבות 2',
])
check('a whole day is written as dates', wholeDay && new URL(calendarLink(wholeDay)).searchParams.get('dates'), '20261120/20261121')

// ---------- The Hebrew date (src/lib/format.ts) ----------

check('a day in letters', hebrewNumber(3), 'ג׳')
check('fifteen is nine and six', hebrewNumber(15), 'ט״ו')
check('sixteen is nine and seven', hebrewNumber(16), 'ט״ז')
check('thirty', hebrewNumber(30), 'ל׳')
check('a year, without its thousands', hebrewNumber(5787), 'תשפ״ז')
check('a round year', hebrewNumber(5800), 'ת״ת')
check('a date', hebrewDate('2026-11-13T12:00:00'), 'ג׳ בכסלו תשפ״ז')
check('the new year', hebrewDate('2026-09-12T12:00:00'), 'א׳ בתשרי תשפ״ז')

// ---------- Orders: a confirmed order is a parcel on its way ----------

check('an order confirmed, with its number', orderOf('אישור הזמנה #350159', 'תודה על ההזמנה!'), { number: '350159' })
check('"thank you for choosing us - order number"', orderOf('תודה שבחרתם בחנות - הזמנה מספר: 961104108', 'ההזמנה תטופל בהקדם'), { number: '961104108' })
check('an English order confirmation', orderOf('Your order #A-1182 is confirmed', ''), { number: '1182' })
check('an English order number in the text', orderOf('Thanks for your order', 'Order number: 4471239'), { number: '4471239' })
check('the order\'s invoice is not the order', orderOf('חשבונית מס קבלה - הזמנה 350159', ''), null)
check('a cancelled order is not on its way', orderOf('ההזמנה שלך בוטלה', ''), null)
check('a calendar invitation is not an order', orderOf('הזמנה: ישיבת צוות @ יום ג׳ 10:00', ''), null)
check('an ordinary letter is not an order', orderOf('מה שלומך?', 'ראיתי את ההזמנה לחתונה'), null)

check('a shop is known by its site and its name', shopWords({ name: '"פרדוקס שיווק והפצה בע״מ"', email: 'noreply@paradox-shop.co.il' }), ['paradox-shop', 'פרדוקס'])
check('an address with no name gives its site only', shopWords({ name: '', email: 'noreply@kspstore.co.il' }), ['kspstore'])
check('"noreply" is nobody\'s name', shopWords({ name: 'noreply', email: 'no-reply@mail.zabar.example' }), ['zabar'])

const day = (d: number, h = 12) => new Date(Date.UTC(2026, 10, d, h)).toISOString()
const order = { id: 'o', date: day(28, 21), subject: 'אישור הזמנה #350159', snippet: '', from: { name: 'פרדוקס שיווק והפצה', email: 'noreply@paradox-shop.co.il' } }
const others = [
  { id: 'invoice', date: day(28, 21), subject: 'חשבונית מס קבלה', snippet: '', from: { name: 'פרדוקס שיווק והפצה', email: 'no-reply@payments.example' } },
  { id: 'paid', date: day(28, 22), subject: 'החיוב שלך אצל פרדוקס התקבל', snippet: '', from: { name: 'PayPay', email: 'no-reply@payments.example' } },
  { id: 'friend', date: day(29), subject: 'נפגשים?', snippet: '', from: { name: 'דנה', email: 'dana@example.com' } },
  { id: 'old', date: day(10), subject: 'אישור הזמנה ישנה', snippet: '', from: { name: 'פרדוקס', email: 'noreply@paradox-shop.co.il' } },
]
check('"arrived" files the order with its invoice and the payment note, nothing else', parcelLetters(order, [order, ...others]), ['o', 'invoice', 'paid'])

// ---------- Leaving a mailing list ----------

check('one click, from the header', wayOut('<https://list.example/u?x=1>, <mailto:leave@list.example?subject=unsubscribe>', 'List-Unsubscribe=One-Click', '', ''), { url: 'https://list.example/u?x=1', mailto: 'leave@list.example?subject=unsubscribe', oneClick: true, page: 'https://list.example/u?x=1' })
check('an email only', wayOut('<mailto:leave@list.example>', '', '', ''), { url: undefined, mailto: 'leave@list.example', oneClick: false, page: undefined })
check('no header: the link at the foot', wayOut('', '', '<p>מבצע!</p><p>להסרה מרשימת התפוצה <a href="https://shop.example/remove?u=9">לחצו כאן</a></p>', ''), { url: undefined, mailto: undefined, oneClick: false, page: 'https://shop.example/remove?u=9' })
check('a link whose own words say "unsubscribe"', footLink('<a href="https://news.example/a">לכתבה</a> <a href="https://news.example/u/77">Unsubscribe</a>'), 'https://news.example/u/77')
check('a forum\'s "cancel the subscription to this forum"', footLink('<div class="unsubscribelink"><a href="https://forum.example/subscribe.php?id=3">ביטול המנוי לפורום זה</a></div>'), 'https://forum.example/subscribe.php?id=3')
check('"להסרה" in plain text', footLink('', 'תודה!\nלהסרה: https://list.example/r/4'), 'https://list.example/r/4')
check('"למען הסר ספק" is not a way out', footLink('<p>למען הסר ספק, החנות רשאית לבטל הזמנה. <a href="https://shop.example/terms">לחצו כאן</a></p>'), null)
check('a whole block wrapped in a link is not the removal link', footLink(`<a href="https://shop.example/deal">${'מבצע גדול על כל המוצרים '.repeat(5)}הסרה</a>`), null)
check('a service letter has no way out', wayOut('', '', '<p>הקוד שלך הוא 419716</p><a href="https://site.example/help">עזרה</a>', ''), undefined)

// ---------- Dates written in a letter ----------

const sent = new Date(2026, 11, 7, 10, 18)
const event = (subject: string, text: string, now = sent) =>
  datesIn(subject, text, sent, now).map((found) => ({
    start: `${found.start.getDate()}.${found.start.getMonth() + 1}.${found.start.getFullYear()}${found.allDay ? '' : ` ${found.start.toTimeString().slice(0, 5)}`}`,
    end: found.end ? found.end.toTimeString().slice(0, 5) : null,
    place: found.location,
    title: found.title,
  }))
check(
  'a lecture: its day, its opening hour, its end and its hall',
  event('מועדון החלל מזמין אתכם להרצאה', 'האירוע יתקיים ביום רביעי, יג בטבת, 23 בדצמבר 2026, באולם הגדול בקמפוס, דרך הדוגמה 1, רעננה\nאפשר להצטרף גם בזום\n17:30 התכנסות וכיבוד קל\n18:00 הרצאה\n19:00 סיום משוער'),
  [{ start: '23.12.2026 17:30', end: '19:00', place: 'האולם הגדול בקמפוס, דרך הדוגמה 1, רעננה', title: 'מועדון החלל מזמין אתכם להרצאה' }],
)
check(
  "the lecture's program, hour by hour",
  datesIn('הרצאה', '23 בדצמבר 2026, באולם הגדול\n17:30 התכנסות וכיבוד קל\n18:00 הרצאה: גלים מהחלל\n19:00 סיום משוער', sent, sent)[0]?.agenda,
  [{ minutes: 17 * 60 + 30, text: 'התכנסות וכיבוד קל' }, { minutes: 18 * 60, text: 'הרצאה: גלים מהחלל' }, { minutes: 19 * 60, text: 'סיום משוער' }],
)
check(
  'an address that runs on to the next line',
  event('הרצאה', 'ביום רביעי, 23 בדצמבר 2026, באולם הגדול\nקמפוס הדוגמה, דרך הדוגמה 1, רעננה\nאפשר להצטרף גם בזום\n17:30 התכנסות')[0]?.place,
  'האולם הגדול, קמפוס הדוגמה, דרך הדוגמה 1, רעננה',
)
check(
  'the calendar\'s description holds the program and where it came from',
  new URL(calendarLink({ title: 'הרצאה', start: new Date(2026, 11, 23, 17, 30), end: null, allDay: false, location: '', organizer: '', cancelled: false, agenda: [{ minutes: 1050, text: 'התכנסות' }, { minutes: 1080, text: 'הרצאה' }], details: 'מתוך מכתב מהמתנ״ס' })).searchParams.get('details'),
  '17:30 התכנסות\n18:00 הרצאה\n\nמתוך מכתב מהמתנ״ס',
)
check('one hour is no program', datesIn('אסיפה', 'ב־15.12 בשעה 18:00', sent, sent)[0]?.agenda, undefined)
check('a day in numbers with an hour range', event('אסיפת הורים', 'נפגשים ב־15.12 בין 18:00–19:30 בכיתה.'), [{ start: '15.12.2026 18:00', end: '19:30', place: '', title: 'אסיפת הורים' }])
check('a day with no hour is all day', event('Fwd: חופשה', 'המשרד סגור ביום ראשון, 3 בינואר.'), [{ start: '3.1.2027', end: null, place: '', title: 'חופשה' }])
check('an English date with pm', event('Webinar', 'Join us on December 15, 2026 at 7pm (Israel time).'), [{ start: '15.12.2026 19:00', end: null, place: '', title: 'Webinar' }])
check('"tomorrow at 10:00"', event('תזכורת', 'מחכים לך מחר בשעה 10:00. כתובת: רחוב הדוגמה 5, תל אביב'), [{ start: '8.12.2026 10:00', end: null, place: 'רחוב הדוגמה 5, תל אביב', title: 'תזכורת' }])
check('a date that passed is left out', event('סיכום', 'הפגישה התקיימה ב־2 בדצמבר 2026 בשעה 10:00.'), [])
check('a price is not a date', event('חשבונית', 'סה״כ 12.50 ₪, מע״מ 2.10'), [])
check('a version is not a date', event('עדכון', 'גרסה 3.12 זמינה עכשיו'), [])
check('"today" with no hour is just a word', event('מבצע', 'רק היום! הנחה על הכול'), [])
check('the letter\'s own date with no hour is left out', event('ניוזלטר', 'גיליון 7 בדצמבר 2026'), [])
check('a day written twice is one event, with its hour', event('הרצאה ב־23 בדצמבר', 'ניפגש ב־23 בדצמבר בשעה 18:00'), [{ start: '23.12.2026 18:00', end: null, place: '', title: 'הרצאה ב־23 בדצמבר' }])
check('"מועדון" holds no "until"', event('מועדון', '20 בדצמבר 2026\n20:00 מועדון הקולנוע\n22:00 סיום'), [{ start: '20.12.2026 20:00', end: '22:00', place: '', title: 'מועדון' }])
check('a day with no year in January is next year\'s', event('כנס', 'הכנס ייערך ב־12 בינואר.'), [{ start: '12.1.2027', end: null, place: '', title: 'כנס' }])

if (failed) {
  console.error('\nsome kinds were told apart wrongly')
  process.exit(1)
}
console.log('\nall kinds are told apart')
