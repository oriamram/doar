# Doar: design system

Doar ("דואר", mail) is a Gmail client that looks and behaves like a writing desk in a
post office. This file records what the design is made of and the rules it keeps, so
new screens stay in the same world.

The same desk holds the other apps in this repo (the notes, "פתקיות", so far): they
keep the same rules, tokens and voice, and add their own objects at the end of this
file. What every app shares is code too: `packages/desk` (fonts, tokens, the desk and
its light).

## The idea

Everything sits on a **desk lit by a lamp**. Mail is real paper on it:

| Thing in the app | Object on the desk |
| --- | --- |
| An email in a list | An envelope, with the sender's stamp |
| An opened email | The envelope with its flap open and the letter slid out |
| Unread / read | Fresh paper with an airmail edge and a red seal / aged paper lying flat |
| Updates, promotions, social mail | A bundle of envelopes tied with twine |
| Filters | Paper luggage tags, punched at the end |
| Your labels | Strips of embossing-machine tape |
| Starred | A gold foil star sticker |
| Attached files | A steel paperclip on the envelope; photo prints and paper slips in the letter |
| Writing an email | A telegram form ("טופס 11"); Send is a stamp you stick on |
| Sending | The letter is sealed in an airmail envelope, stamped, and flies off |
| Checking for mail (phones) | Pulling the list down reveals a brass mail slot |
| Undo notes | A receipt torn off at the top |
| Sending later | A clock beside the Send stamp; the form "טופס 12 · מועד המשלוח" sets the time |
| A letter waiting for its time | A slip with a blue edge and a clock, in its own folder ("מתוזמנים") |
| Automatic labels | The form "טופס 9 · הוראות מיון": a sender, and the tape label its mail gets by itself |
| One-time suggestions (install, notifications) | A paper note with a blue edge at the top of the inbox |
| Settings and other forms | Printed forms with a form number |
| A held letter ("דואר שמור") | An hourglass; a blue slip on the letter says when it returns; the form "טופס 14 · החזקת דבר דואר"; the folder "שמורים" exists only while something is in it |
| A registered letter ("דואר רשום") | The "R" of a registered label: beside Send when writing, on the letter while it waits, in red when it came back unanswered; the form "טופס 15 · רישום דבר דואר" |
| A letter the server brought back | Stands first in the inbox under the heading "חזרו אליך", with a red slip |
| An express sender | A small red express strip beside the name |
| Opening hours for notifications | Two clocks, the week's days as round stamps, and "סגור בשבת" |
| A one-time code | A queue ticket ("פתק תור"): pale ticket paper torn at both ends, the digits in large typewriter type, a stub that copies them. Fresh for 15 minutes on the counter at the top of the inbox; faded after. Once copied, its letter goes to the bin 15 minutes later |
| A parcel | A kraft delivery slip, "הודעה על דבר דואר", filled in like a form: carrier, status, number; "2 חבילות בדרך" is a kraft strip on the counter. A confirmed order counts too ("הוזמנה"), because many shops never write when it leaves; each line of the strip ends in a small green stamp, "הגיעה", that files the parcel's letters (the order, its invoice, the payment note) with an undo |
| A receipt | Thermal paper torn off its roll (a zigzag end), the sum at its edge; all of them stand on the receipts spike, "דוקרן הקבלות" (form 16), and the button on the paper, "כל הקבלות", goes there |
| Subscriptions | "מנויים" (form 20, "הוראות קבע"): a ledger's two sums on top (the last twelve months, and every month now, in shekels "בערך" when there are several currencies, each currency below). Each subscription is a manila monthly pass: its stamp, its name and plan, its price for its period, and a row of twelve holes, punched through (the desk shows in the hole) for every month it charged, read right to left like the page. Under it the next charge, or "נראה שהסתיים". One that stopped is an older, paler pass in a section of its own. Pressed, a pass shows its receipts and "זה לא מנוי"; senders that charged more than once but don't look like one are listed below with "זה מנוי" |
| An invitation, or a date written in a letter | A post office's rubber date stamp in blue ink, double-framed and a little askew, the ink taking unevenly: the weekday, the date in the dater's figures (16.12.26), the hour. Beside it only the place (the hall, then the rest of the address under it) and "ליומן" as the send button is: a red stamp with a calendar sheet on it, askew, the word beside it. The program is not shown; it goes to the calendar's description. A cancelled meeting is stamped in red |
| A leaflet (list mail, promotions) | A thinner row: who and what, no first words |
| Return to sender | The post office's red double-ruled stamp with a pointing hand, "הוחזר לשולח", struck at an angle; it lands, waits five seconds, then acts |
| A checked sender | A small red wax seal beside the address: whole when Gmail verified the sender, split in two when something is wrong; the reasons stand on a strip at the head of the letter (red for serious, amber for "worth a look") |
| The address book | A stamp album, "אלבום הבולים": stamps mounted in rows on a ruled page; a sender's card is form 17 |
| Unread mail waiting to be opened | A manila strip tied with twine at the top of the inbox: "הדוור הביא 8 מכתבים · לפתוח אחד־אחד" |
| Opening the mail | A pile of cards on the whole desk, one letter each (bundled letters too, with their bundle's kraft tag), the next showing under the top one. The top card follows the finger and tilts: swiped left it goes to the bin (a red "לפח" stamp shows as it goes, and the undo note brings it back), right it is marked read and stays (a green "נקרא"); pressed, it opens as the full letter. Five ticket stubs under the thumb, laid out left to right like the swipes: bin, file, later, reply, read. The pile that is left shows as paper edges in the bar |
| The clear desk | The one long moment in the app (1.2 s, skipped with reduced motion): the lamp warms, and a round red date stamp, "אין דואר", lands on a green leather blotter |
| A note on a letter | A yellow slip under a steel paperclip, a little crooked; a yellow corner at the letter's edge in the list |
| Going anywhere (Ctrl+K) | "לאן?": a paper card with one line to type on; the chosen line is inked |
| The files that came by mail | "מגירת הקבצים" (form 18): the file slips of the reader, in a grid |
| Day and night | The lamp's bead chain with a brass pull, hanging beside the logo |
| The weight of the files being sent | A postal scale's line in the writing form, red near the limit |
| The guide ("מה דואר יודע לעשות", נספח ב׳) | A printed booklet over the whole desk. Every thing the app does is one row: a small picture of the real object lying on a piece of the desk, its name, and what the name means in everyday words. A row opens into a blue-edged slip that says how ("איך") and why ("למה"), and can lead to the thing itself. The chapters are the inbox's paper tags on a strip of the desk; they jump, and they follow the reading |
| A line to write on in a form | Pale paper with a thin ruled border (`.text-input`); it stays light at night, like the form it is on |
| Managing labels | The form "טופס 5 · רישום תוויות": a row per label, and dots of tape color |
| Earlier letters quoted under a reply | Folded behind a small paper tab ("···") at the foot of the letter |
| "New letter" | A blue airmail label |
| Your account | A red wax seal with your initial |
| Folders | A manila folder tab pulled out toward the mail |
| The logo and app icon | A fresh, unread letter: an airmail envelope sealed with red wax, a post horn pressed into the seal |

Stamps follow **Doar Ivri (1948)**, Israel's first stamps: a coin on a field of one
color, each value in its own color. Senders get one of seven such colors, always the same.

**The logo** is one photo-real picture of that envelope (`design/logo/envelope.png`, made
with an image model in a single take, 12 November 2026). Inside the app it lies straight on
the desk with a soft shadow; as an app icon it lies on a red card (`--ink-red`).
`python scripts/make-icons.py` rebuilds every size from it: web app icons, browser tab
icon, and the Android launcher icons. It carries no text, so it reads the same in any language.

## Rules (and where they come from)

1. **Realism is for showing what can be pressed.** Every object does what the real one
   would: tags filter, the stamp sends, the slot delivers. Nothing is decoration only.
   (Research on flat design: weak "this is clickable" cues cost users effort.)
2. **Text sits on plain paper.** Paper texture stays under 3% contrast; age is shown by
   paper color and darker edges, never by stains under text. (Studies of text on
   textured backgrounds: texture slows reading, and average contrast hides weak spots.)
3. **Dark ink on light paper, day and night.** Paper stays cream in the night theme, only
   dimmer, so letters are always dark-on-light, the easiest to read. Text written on the
   desk itself uses the `--text` colors.
4. **Contrast floor:** small text at least 4.5:1 on whatever it's written on; large or
   bold text and icons at least 3:1 (WCAG 2.2). The token values below were checked.
5. **Touch targets** are at least 40px, 44px for the main ones.
6. **Thumb zone on phones:** the main actions live at the bottom: new letter, reply
   tickets, undo notes.
7. **Motion answers an action and ends within half a second.** Opening a letter takes
   under 0.5s in total. The one longer moment is sending (1.3s), which never blocks.
   `prefers-reduced-motion` turns motion off.
8. **Everything destructive can be undone** for a few seconds (file, delete, spam, send).
9. **One light source:** top, slightly left. Shadows fall down; lifted paper has a
   longer shadow than paper lying flat.

## Tokens (see `packages/desk/tokens.css`)

- Desk: `--desk`, `--desk-deep`, `--desk-raised`; text on it: `--text`, `--text-muted`, `--text-soft`.
- Paper: `--sheet` (fresh), `--sheet-aged` (read), `--sheet-letter`, `--sheet-lining`,
  `--manila`, `--kraft`, `--stamp-paper`.
- Ink on paper: `--ink`, `--ink-muted`, `--ink-faded`, `--ink-red`, `--ink-blue`.
- Brand colors: postal red `#a63a26`, airmail blue `#24407a`, ink navy `#1f2a3a`, cream `#fbf6ea`.
- Shadows: `--shadow-rest`, `--shadow-lift`, `--shadow-press`, `--shadow-float`.
- Type: Discovery (Light / Demibold / Black) for everything; Courier Prime for dates,
  addresses and form numbers.

## Voice

Short, plain Hebrew, in the post office's voice: "לתיוק", "מברק", "המכתב בדרך",
"ממיינים את הדואר…". Buttons say what happens. Errors say what went wrong and what to do.
Plural imperative ("משכו", "בחרו") instead of gendered forms.

## The guide's rules

The guide exists so that nobody has to guess what a name means. It keeps four rules, and
`scripts/check-guide.ts` checks the ones a script can check:

1. **One line each.** A name, and under it what it means (at most 56 characters). How and
   why are one sentence each, shown only when the row is opened.
2. **Everyday words.** No word a newcomer would have to ask about; a thing's own name is
   explained by the line under it ("דוקרן הקבלות": "כל הקבלות של השנה, לפי חודש").
3. **A picture of the thing itself**, drawn from the app's own paper, stamps and ink, so
   it is recognized when it turns up in the mail. Pictures cannot be pressed.
4. **By moment, not by feature**: "when mail arrives", "when you write". At most six rows
   in a chapter; smaller things get one line and no picture.

A new feature is not finished until it has its line in `src/lib/guide.ts` (and, if it is
a main one, its picture in `src/components/GuideArt.tsx`).

## The home-screen widget (Android)

A sheet of Doar's paper on the home screen: the airmail edge along its top, "דואר" in red
ink, and under it how many letters are new and when it last looked. The letters are ruled
lines: who wrote, when, and the subject; an unread one has a drop of red wax and a darker
name, a one-time code in an unread letter is written out in red. ↻ looks now, the pen
writes a new letter, a letter opens in Doar. At night the paper dims, as in the app. Made
small, it shows only the number of new letters. The system's own font: a widget cannot
carry Doar's.

## The notes app ("פתקיות")

The same desk, with notes on it instead of mail. It has few objects, and the first is
borrowed: a note is the yellow slip that Doar clips to a letter.

| Thing in the app | Object on the desk |
| --- | --- |
| A note | A square yellow slip, lying a little crooked (each note has its own small tilt, always the same), one corner curled; its day is typed at the bottom ("היום", "אתמול", "12.11"). A long note fades at the slip's end |
| New note | The pad the slips are torn from ("פתק חדש"): a stack with a strip of glue along its top and the edges of the sheets under it. It lies first among the slips on a PC, straight, because it is heavy; on a phone it waits at the bottom, under the thumb |
| A note being read or written | The slip in hand: larger, straight, over the dimmed desk (darker than behind Doar's forms, because what lies behind is the same yellow), the pen already at the end of what is written. Nothing to save: "סיום" puts it back |
| Throwing a note away | "לפח" on the slip in hand; a receipt torn off at the top says "הפתק נזרק." and offers "ביטול" for six seconds |
| Its icon | The slip on an airmail-blue card, lit from the top left like the red card under Doar's envelope: red is the mail, blue is the notes |

Rules it adds: a slip is never wider than its place, whatever is written on it; an empty
slip is not kept; yellow paper is yellow at night too, only dimmer, with the same dark ink.

## Tried and rejected

- A button named after a place that does something else. The receipt's button said "לדוקרן"
  ("to the spike") and filed the letter: the letter closed and a note said "המכתב תויק".
  A button named after a place goes to that place, and an action keeps one name from the
  button to the note that confirms it.
- Marks drawn over sender stamps in the list (cancellation waves, an X): confusing.
- Small text inside stamps.
- Heavy or blotchy paper texture and stains.
- Decorations that cover information (a postmark over the date).

## Sources

- Flat design and clickability: https://www.nngroup.com/articles/flat-design/
- Skeuomorphic vs flat, by age group (Oswald, 2018): https://flatisbad.com/publications/Oswald-HCI18.pdf
- Text on textured backgrounds (Scharff & Ahumada): https://www.laurenscharff.com/research/Oxford.html
- Thumb zone: https://www.smashingmagazine.com/2016/09/the-thumb-zone-designing-for-mobile-users
- Animation timing: https://web.dev/articles/choosing-the-right-easing and https://valhead.com/?p=2978
- Dark mode and halation: https://www.boia.org/blog/dark-mode-can-improve-text-readability-but-not-for-everyone
- WCAG 2.2: https://w3.org/WAI/standards-guidelines/wcag/new-in-22/
- Inbox bundles: https://uxdesign.cc/lessons-learnt-from-google-inbox-f79d670ddca5
- Doar Ivri stamps: https://www.collectorsclub.org/wp-content/uploads/2017/09/Doar_Ivri.pdf
- Airmail labels: https://wahsonline.com/category/air-mail-etiquettes
