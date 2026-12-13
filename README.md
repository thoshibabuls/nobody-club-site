# The Nobody Club website, version 4

Plain HTML, CSS and JavaScript. There is no framework, no npm and no build step. Every page opens straight from a web server.

Version 4 rebuilds version 3 (`../site/`, kept as it was). The audit is in `../audit/SITE-V4-AUDIT.md` and the plan, with every decision and its reason, in `../audit/SITE-V4-PLAN.md`. Screenshots of both versions are in `../audit/img/site-v4/before/` and `after/`, with side-by-side pairs named `compare-<page>-<width>.jpg`.









## v11.8 (13 Dec 2026)

- Home reveal: the house curtain is velvet in the 3D room (`hang()` in hero3d.js). The hero is pinned for 90svh of scroll (`html.pin3d .hero-pin`); that scroll opens the curtain frame by frame, "Raise the curtain" plays it in 2.8 s. A timecode counts 72 frames. When open, the pin collapses and the scroll position is corrected so the view does not move; then the headline, carpet and craft tour follow. CSS drapes stand in before WebGL is ready; reduced motion skips it.
- Real props: Poly Haven CC0 vintage video camera beside the projector, a notebook on the poet's stool, a chai tea set at the stage edge (desktop).
- The crafts ticker is set like a gig poster: condensed caps, handwriting, serif italic, outline, label-maker tape and a rubber stamp, with film perforations between.

## v11.7 (13 Dec 2026)

- Experience: Indian performance photos (dancers in stage light, a singer with guitar, saree dancers, a string-lit stage) cross-fade under a warm film grade with grain; amber accents through the page.
- Directory: the hero is a casting board, craft photos pinned as polaroids on cork under a "Casting call" stamp. The listing preview is a film slate (name, craft, rate, area, scene, take, date) that claps when the name goes on and when the listing is sent.
- Merch: the order panel is a print-shop job docket on a clipboard (job number follows the print, "On press" stamp). The poster card is taped and tilted. "How ordering works" shows the real DM the order button writes, updated live with the chosen print and size.
- Watch: the marquee hangs from chains on a lit brick wall beside the headline, swaying slightly.

## v11.6 (13 Dec 2026)

- Home opens on a closed velvet curtain on every visit (not with reduced motion). "Raise the curtain", a click, a key, a scroll or five seconds parts it; the drapes stay tied back at the sides under the valance, the photo cards fade in, the carpet rolls and the light tours the crafts.
- Plastic chairs replaced by Poly Haven's CC0 Painted Wooden Chair 02 (textures cut to 512 px), set slightly out of line, with a handwritten "Reserved for you" card on one.

## v11.5 (13 Dec 2026)

- Home: on a first visit (once per session, not with reduced motion) velvet curtains part when the stage is lit, a red carpet rolls down the middle of the boards, and the light tours each craft. The page-root flag is `curtain-on` (a root class named `curtain` would hide the page). A two-row ticker of crafts runs under "Everyone here started as a nobody". Joining scenes flow in two columns with no empty boxes.
- Experience: four night photos cross-fade slowly behind the headline; the ticket's "tonight" and note move a little.
- Watch: no title box; the marquee reads YOUR FILM. "Your film" card says 2027.
- Merch: prints shown in screen-printing frames with paper tags, dropped in on load, "On press" on the chosen one. Mug, bag and poster are three equal cards.
- Forms: one calmer size everywhere (560 px, 44 px fields, smaller chips).

## v11.3 (13 Dec 2026)

- Home: "What's your thing?" chips aim the 3D followspot at that craft's prop and chalk "4. you · poetry" on the board; "Join as a poet" carries name and interest to Join. The photo cards moved to their own band under the stage. The manifesto lost the repeated doors for a short founder's note (draft, for the owner to approve). River photos are about the arts and the city's film walls. The Merch tile shows our tee. Joining is told as a four-scene screenplay.
- Experience: hero over the string-light photo with a paper ticket for the next show that tilts with the pointer (`[data-tilt]`) and tears at the stub.
- Watch: a "Picture House" canopy over the marquee, hand-hung letters, centred form; "Nobodies who filled rooms" tells three true stories (Pelli Choopulu, C/o Kancharapalem, Balagam), sources in the film-fact list.
- Merch: a new print is pulled across the tee by a squeegee. Directory preview is listing-sized.
- A film-fact card shows once a visit after 20 s of reading; closable with × or Escape; each fact links its source.

## v11.2 (13 Dec 2026)

- Merch: the ten prints are a numbered list with full names and colours; the club mug is for sale, the carry bag is shown only. The poster wall is a dense wall of Telugu film posters (public domain or CC BY-SA, from Wikimedia Commons, credited in Privacy) with the club poster taped in the middle.
- Handwritten guide notes with curly arrows (`.hand` with `ar-dr`, `ar-dl`, `ar-ur`, `ar-ul`, `ar-r`, `ar-l`, `ar-d`; add `.ink` on light backgrounds) on Home, Merch, Join, Directory, Experience, Watch and every footer.
- Watch rebuilt: a cinema marquee whose letters flip to the film title you type (carried to the stage form), then a premiere night as four ticket stubs. The old screen hero, its photo carousel and the leader countdown are gone.

## v11.1 (13 Dec 2026): owner's second pass

- Join, Directory and stage forms ask for WhatsApp (required) and email (optional); no Instagram field, a follow-us line instead. Member numbers 002 to 018 are kept back: the first public join is 019.
- Forms sized for a desk (two fields per row, 600 px wide). Directory index is search-first: nobody shows until you search or pick a craft. Three rates rewritten as three cards.
- Merch: wristbands gone; the mug and the poster are shown, not sold; no Mockup labels; the walls show Telugu cinema posters (public domain and CC BY-SA, credited in Privacy); the side panel animates when the print changes.
- Home: the photo cards are back under the 3D stage; type your name and it is chalked on tonight's list on the board, with "Join as you"; scrolling walks the camera to the stage; handwritten notes (Caveat). The board picture was upside down and is fixed. FAQ loses "Whose photographs are these?".
- Watch: a film leader counts 5 to 1 on the screen before the title. New poster everywhere, and as the share image.

## v11 (13 Dec 2026): own domain, members database, polish

- Hosting moves to Cloudflare: a Worker (`worker/index.js`) serves this folder as static files and answers `/api/*`; D1 (`worker/schema.sql`) keeps members, Directory listings and stage requests; Turnstile checks every form for bots; Cloudflare Access guards `/admin/`. Steps: `docs/GO-LIVE.md`.
- No phone numbers anywhere. Join asks for name, email, optional Instagram and what you would turn up for, and hands back the next member number (001 is Mr Nobody). The number fills the member card and the Story card (three looks: Sun, Night, Charminar).
- Directory index loads approved listings from the database, with search and a one-craft filter. `/admin/` lists members, listings (approve or hide) and stage requests, with CSV export.
- Credits page folded into Privacy and terms (`/credits/` redirects). Contact email: reachthenobodyclub@gmail.com.
- Movie Roulette and the Weekend Guide marked coming soon. Home: the club poster art replaces the Charminar clip; the AI microphone clip is gone from the hero; festoon bulbs look like a real string.
- Merch: numbered print tiles replace the hanger rail; the club mug, the carry bag, the latest A4 poster and drawn wristbands.
- Body text in Poppins (the typeface on the club's mugs and bags). Footer: "Made with ♥ in Hyderabad, by nobodies on their way to somebody."
- Security: CSP with hashed inline scripts, HSTS, frame denial (`_headers`, made by `worker/make-headers.py`); server-side validation, same-origin and rate limits on every POST.
- Local: `npx wrangler dev --local --port 8788`, tests `npm test` and `node --test worker/api.test.mjs`.

## What changed from version 3

- **v8 (11 Dec 2026): polish.** Every font size is on one type scale. Home's hero fills exactly one screen, with a proof line and captions on the fan. The FAQ is in two columns. Some copy is warmer. See `../audit/v4-skill-audits/17-v8-home-polish.md`.
- **v7 (11 Dec 2026): the pages rebuilt.** Experience, Watch, Wear and Directory each open on a full-bleed photograph of their own room. Every step sequence on the site is one "light track". Home's fan has seven cards and follows a mouse in depth. The new parts are in `assets/css/v7.css`, loaded after `site.css`. See `../audit/v4-skill-audits/16-v7-pages.md` and "v7 parts" below.
- **v6 (11 Dec 2026): effects.** Same design as v5, with better motion. How joining works and How the stage works are now stacking cards. The footer is shorter, and the photographers' names sit in a "Photo credits" disclosure. The hero fan answers the pointer, the photo band drifts at five speeds, and the inner pages get small effects. See `../audit/v4-skill-audits/14-v6-effects.md` and "v6 parts" below.
- **v5 (10 Dec 2026): colour.** Every photograph is now in natural colour (black and white read as generic), 17 photographs of Indian stages and Hyderabad were added, Home moved to a light page modelled on communitie.in's structure, and display type is set in sentence case. See `../audit/v4-skill-audits/13-v5-redesign.md`.
- **Pictures carry the pages.** Version 3 had one real picture. Version 4 has 41 photographs by named photographers, each under a licence that allows this use, graded to one look. Home opens on a wall of them. They stand in for the club's own photographs, which replace them slot by slot as the nights happen.
- **Fewer words.** Home shows 27 words on a phone's first screen (version 3: 79).
- **No AI pictures or film.** The AI hero film, seat and stage stills and tee renders are gone. The tee print is set in type, and two marked slots wait for real tee photographs.
- **Each page is its own room.** The mode switch is gone. Each page has a fixed theme (below), and moving between pages is a cut.
- **Fonts are self-hosted.** No request goes to Google.

## Pages and their themes

| Page | File | Theme | Its moment |
|---|---|---|---|
| Home | `index.html` | Open door (light grey, white surfaces) | A fanned stack of colour photographs, the centre card in the door's yellow, dealt out once per visit; then a band of photo columns that drift as you scroll |
| To experience | `experience/index.html` | Cut-out (white sheets) | Title cards for how the stage works, with the board of what's on |
| To watch | `watch/index.html` | After hours, cinema | A screen and a strip of frames; tap a frame to put it on the screen |
| To wear | `wear/index.html` | Frame yellow | The tee print turns between front and back |
| To be found | `directory/index.html` | Somebody | A live preview of your listing as you fill the form |
| Join | `join/index.html` | Open door (light grey) | The steps after joining light up when the form is sent |
| Picture credits | `credits/index.html` | After hours | Every photograph, its author, source and licence |
| Privacy and terms | `privacy/index.html` | After hours | A draft; the `{{…}}` parts are for the club. It stays out of search until they are filled. |
| Not found | `404.html` | After hours | Root paths, so it only works on a real server |

The themes are tokens at the top of `assets/css/site.css`, under `html[data-page-theme=…]`. The locked palette is `#FFFFFF`, `#141414`, `#F5B700` and `#FAE8B8`. Frame yellow is never used for text on white.

## What moves

Each moving part has one job. With reduced motion turned on, nothing moves and nothing is hidden.

1. **Page cuts.** The browser's own cross-document View Transitions. Each theme has its cut (a wipe, a drop, a fade for the cinema), and a page always enters with its own cut, wherever you came from: the pages sit side by side, so no move between them implies an order. Only the browser's Back (a step back through history) plays the cut the other way. Browsers without View Transitions just change page.
2. **The wall lights up.** On the first visit to Home in a session, the photographs come up from dark in a stagger (520 ms each). Never twice.
3. **The light track (v7).** Every step sequence (Home, Experience, Watch, Wear) sits on one rail. As the section crosses the screen, a line of light runs along the rail and lights each number in turn, with its photograph and words. CSS only: a named view timeline on the list (`--trk`). Without scroll-driven animation, or with reduced motion, every step shows lit.
4. **The closing lines** light word by word as they scroll in. CSS scroll-driven animation: one view timeline per line, and each word's range starts a step later (`--i` of `--n`, set by `site.js`). Screen readers get the whole sentence once.
5. **The Watch screen and the Wear print** change only when tapped.

## Taps, hover and focus

- **Press.** The phone's grey tap flash is off, so every control answers on press: buttons and pictures give a little (scale 0.97 and 0.98), rows and links in text take a faint tint of their text colour (`--tint`), and phone-bar tabs take the current tab's colours. With reduced motion, pictures dim instead.
- **Hover** only where a mouse can hover (`(hover: hover) and (pointer: fine)`), so nothing sticks after a tap.
- **Focus.** A 3 px ring in each theme's `--focus` colour. Ink surfaces on light pages (the footer, Wear's ink band) set their own (`--glow`), so the ring is never ink on ink.
- **Zoom** always works, strips included (`touch-action: manipulation`).

## v10 (to v10.7): a 3D Home stage, a proper Merch page, new page names

Plan: `../prompts/SITE-V10-REWORK-PROMPT.md`. Audits and build records: `../audit/v4-skill-audits/22-v10-rework.md` and `23-hero3d-merch-realism.md`.

- **Home hero (`.hero3d`, `assets/js/hero3d.js`):** a small room after dark in three.js 0.170, self-hosted under `assets/js/vendor/` and loaded through the import map on Home only, after `load` in idle time. The pointer steers a weighted followspot across the stage; the light names the craft it finds (`.tag3d`). Typing a name in `#nm-i` answers in the headline and lights every bulb. Real surfaces and props are Poly Haven CC0: floor and brick textures in `assets/img/stage/`, glTF models in `assets/models/` (textures cut to 512 px). Desktop adds bloom, grain, a vignette and spot shadows. Reduced motion, Save-Data or no WebGL get the CSS still (`.static`). The app's browser pane caps WebGL at about 3 fps, so judge speed in a real browser.
- **Header sync:** a page with a dark hero sets `data-hero="dark"` and `--hero-top` on `<html>`; the header matches until `.hdr-past` is set by an IntersectionObserver in `v10.js`.
- **Names (user, 12 Dec 2026):** Watch is "Nobody’s premiere.", Merch is "Put it on.". Experience keeps "To be there".
- **Merch (`.shop`):** title row across the top. Desktop: the person tall on the left, the tee and the print stacked on the right, the block sized to the screen; the pinned side column holds the tee name, the rack (`.tee-rail`, two rails of five hangers), size and order. Phones: title, a swipe rail, the swipe gallery, then name, size and order. Model shots in `assets/img/tees/model/` are AI-generated and labelled. Tee mockups were cleaned of speckle noise in v10.6.
- **Watch:** an autoplaying carousel (`.cine-car`, 4 s, a timer bar, a pause button; holds only on keyboard focus).
- **Experience:** `.next-row[data-date]` is the ticket row; `v10.js` writes the relative day, or "Next date to come." after the date.
- **Directory:** a wall of eight craft photo cards (`.cr-grid`), each the "List yourself" link.
- **Home "How joining works" (`.jm`):** a membership card builds as you scroll the four steps.

## v9.4: a wall that fills wide screens; Watch is a cinema; Merch is a rail of tees; creative page names

- **Photo wall:** an explicit height (`min(62.5vw, 94svh)` on desktop). With `aspect-ratio`, `max-height` also capped the width, so wide screens got a narrow wall pushed to the left.
- **Page names, in the voice of "To be found":**
  - Watch is "To be seen";
  - Experience is "To be there";
  - Merch is "Made by nobodies", the line printed on the tee.
  - The Home tiles use the same names.
- **Watch header (`.room-cinema`):** the picture is a screen (2.39:1 on desktop, 16:9 on phones) in a dark room.
  - **Room light:** `.cine-glow` is a blurred copy of the picture, through `--screen-img`, that comes up after the curtain opens.
  - **Changing picture:** picking a frame changes the screen and the room's light. site.js writes a full address, because a `url()` in a custom property resolves against the stylesheet.
- **Frames row (`.frames.film`):**
  - **Film look:** sprocket holes run along both edges and travel with the strip (`background-attachment: local`).
  - **Arrival:** the strip feeds in from the right as it arrives.
  - **Frames:** they stay dim until you point at one; the one on the screen says so.
- **Merch header (`.mhero`):** five of the club's tees hang on a rail (three on phones).
  - **On load:** once the pictures have arrived, the rail draws and the tees drop on and swing to rest, the centre one first.
  - **Hover:** a tee swings.
  - **Tap:** a tee picks itself on the stage below and scrolls there. Without the script it is a `?tee=` link.

## v9.3: the joining steps come alive; page headers open when their photograph arrives

- **Home, How joining works** (scroll-scrubbed on `--trk`, tied to the light reaching each step):
  - photographs wipe in (`trk-wipe`);
  - each number sends out one ring (`.trk-n::after`);
  - the step 1 poster is scanned (`.trk-poster::before`);
  - the member number rolls like an odometer to 047 (`.trk-no .odo`, three digit strips that rest on 047).
- **Header photographs (Merch, Watch, Experience, Directory):**
  - **Held dark:** each stays dark until it has arrived; site.js adds `.room.is-open` (at 2.4 s at most), and without the script CSS opens it at 2.6 s with `room-hold`.
  - **How each opens:** per page theme, set by `--room-closed` and `--room-opened`:
    - Watch: a curtain parting;
    - Merch: a print pulled up;
    - Directory: a spotlight widening (`circle()`);
    - Experience: the lights coming up (opacity).
  - **Heading:** it sits in `.rv` and rises through its own line.
  - **Preloading:** each header photograph is preloaded.
  - **Reduced motion:** no held state and no movement.

## v9.2: Merch, a Home button, and a photo wall that scrolls along

- **Wear is now Merch.**
  - The folder is `merch/`. Every link, label, title and the sitemap say Merch.
  - `wear/index.html` forwards to `merch/index.html`, keeping `?tee=` and any `#section`, so old links still work.
- **Home button:** Home is the first item in the header menu, the footer menu and the phone bar. It is marked current on Home.
  - The phone bar holds six tabs.
  - Its labels step down to 11 px under 420 px wide, and to 10 px under 360 px.
- **Home opens at the top:** a reload starts there (`history.scrollRestoration = 'manual'` when there is no `#section` in the address).
- **The photo band is a longer wall:**
  - 30 photographs in five columns of six; on phones, three columns of ten, because site.js moves columns four and five's photographs into the three that show.
  - The window's height follows its width (`aspect-ratio`), so the columns always hold more than it shows.
  - Whole columns move with the scroll, alternate ones the other way, at five speeds.
  - With reduced motion, the wall stands still.

## v9: the club's own tees, Wear in their colours, no free offer

- **Wear has a new theme, `print`:** black ground (#0b0a09), the cream of the tees' lettering (#efe4cb) and the antique gold of their illustrations (#c8a062). The yellow is gone. The theme tokens are in v7.css (v9 block, base layer).
- **Ten real tees:** the designs and mockups come from the club's Drive folder (Redturtle/Nobody - Tees), in `assets/img/tees/`:
  - `<slug>-tee-{240,640,1200}.webp` and `<slug>-print-{520,1000}.webp`;
  - the five light-background mockups were cut out and set on the same black ground as the five Gemini mockups;
  - every frame is cropped above the Gemini watermark;
  - the page says they are mockups, five made with Gemini, and so does the Credits page.
- **The tee stage (`[data-tees]`, data in `#tee-data`):**
  - pick a tee on the rail and it moves onto the stage (same-document view transition, `tee-morph`);
  - the name, colour swatch and the order form's item follow the pick, and `?tee=<slug>` opens a shared link on it;
  - Tee and Print switch between mockup and artwork, with a clip-path wipe;
  - the rail swings on hover and scrolls on phones (a tab stop while it overflows);
  - the light behind the tee comes up on scroll.
  - With reduced motion, a pick changes the stage at once.
- **Copy:**
  - the footer reads "Hyd. Founded by Mr Nobody, 2026.";
  - every "free for the first hundred" and "never pay" offer is gone, because membership is a paid community;
  - the Home FAQ asks "Is membership free?" (no) and "Can I buy the tees?", and the FAQ schema matches;
  - Join says "Paid membership. Price on request."
  - The stage offer for performers and free Directory listing are unchanged.

## v8.3: video you can see

The user could not see the video: each clip played once for 5 seconds in a small card, then held still and read as a photo.
Where a browser refused autoplay, no button offered to play it, so the video never showed at all.

- **Seamless loops:** both clips are re-encoded as loops, under the same file names.
  - The microphone plays forward then back: 10 s, with no visible cut.
  - Charminar crossfades its last 0.75 s into its start: 3.75 s.
- **When a clip plays:** while it is on screen; it pauses when it leaves.
- **Pause and play button:** site.js adds one to each clip (`.clip-btn`, top corner, 44 px). A pause by the visitor holds until they press play again.
  - The button meets WCAG 2.2.2: nothing moves for more than 5 s without a way to stop it.
  - It also lets the clip play where it does not start by itself: reduced motion, Save-Data, or blocked autoplay.
- **Markup:** `video[data-clip="…"]` names the clip for the button's label; `data-delay` still waits for the first deal.

## v8.2: fixes from the live audit

These fixes come from the audit of the live v8.1 site (`nobody/audit/v4-skill-audits/19-v81-live-full-skill-audit.md`).

- **Directory stages are links:** each empty stage in The index links to the listing form (`a.stage-go[href="#list"]`). Following it ticks that stage's craft (`data-craft`, site.js). Crew ticks nothing, since crew covers many crafts. The whole card is the target, with a focus ring and a press state. Labels wrap at large text sizes instead of being clipped.
- **Experience's stub row and the keyboard:** while the row scrolls sideways (under 1024 px), it is a tab stop named by its heading (`data-scroller`, site.js), so arrow keys scroll it. When it fits, it is not a tab stop.
- **The hero clip's first-deal wait:** it checks the clip is still on screen before playing, so a quick scroll away never starts it unseen.
- **Home fan on phones:**
  - the two cards hidden under 900 px are `loading="lazy"`, so phones never download them;
  - the four side cards are `fetchpriority="low"`, so the display font and the hero poster arrive first.
- **Phones:** no grey tap flash (`-webkit-tap-highlight-color`); `touch-action: manipulation` on controls; Home tiles show their frame on press.
- **Film strip:** perforations are rounded rectangles at film proportions, not dots.
- **Ticket stubs:** the photos no longer zoom on hover, since the stubs are not links.
- **Brand name:** the logo links carry `translate="no"`.
- **Cleanup:** the dead `.stage-live` rules are gone, and stale comments are corrected.

## v8.1: one step design per page

The user's review of v8 said it was the "same design everywhere": the light track was on five sections, and the six empty stages looked identical. Each step section now takes its design from its page's own world:

- **Home, How joining works:** the light track, with photographs. It stays as the site's signature.
- **Experience, How the stage works:** ticket stubs (`ol.stubs > li.stub`). Each has a photograph, a torn edge with notches, and a number on the tear. They are a row of four on desktop and swipe sideways on phones.
- **Experience, Movie Roulette:** four large yellow numerals on the ink band (`ol.nums`).
- **Watch, Screen your film:** frames on a film strip (`ol.reel`). Its sprocket holes roll as the strip passes the screen.
- **Wear, How ordering works:** three swing tags with a punched hole (`ol.tags > li.tag`). They hang at small angles and swing when the pointer reaches them.
- **Directory, the index:** each empty stage shows its own craft, dimly lit and brighter on hover. The photographs are `theatre-play`, `projector-reels`, `mic-red`, `open-mic-lectern`, `small-stage-band` and `projector-booth`. The lamp clip was removed: it barely moved, so it looked like a still image.

Also in v8.1:
- The first fan card is `charminar-crowd`; the open-mic photograph cropped badly at that size.
- On Experience, What's on lost the sub-headings that repeated the tickets' own names. "Every Saturday evening" moved into the Nobody Nights ticket.

## v8 parts

The audit and plan behind this pass are in `../audit/v4-skill-audits/18-v7-v8-full-skill-audit.md`.

**Moving pictures** (`assets/video/`)
- Each clip has a WebM file, an MP4 file and a WebP poster (its first frame).
- The markup is `<video data-once muted playsinline preload="none" poster="…" aria-hidden="true" tabindex="-1">`.
- `site.js` plays each clip from the start whenever 60% of it comes on screen, then leaves it on its last frame. Off screen it pauses. With a mouse, pointing at a finished clip plays it again. There is no loop, and nothing moves for more than 5 seconds unasked (WCAG 2.2.2).
- A clip never plays with reduced motion or Save-Data.
- `data-delay` holds a clip back by that many milliseconds. The hero clip waits 950 ms for the first deal.
- The three clips:
  - `hero-mic`: Home, the yellow centre card. **AI-generated** with Higgsfield (Seedance 2.5). It shows no people and no event, and it is labelled on the Credits page, in the footer and in the FAQ.
  - `charminar-night`: Home, one tile in the photo band. Video by Balaraju Bhukya on Pexels (Pexels Licence), trimmed to 4.5 s past a close face.
- Clips are credited in `assets/credits.json` (`"type": "video"`) and listed first on the Credits page.

**Other changes**
- Movie Roulette's steps are a compact vertical light track (`.trk.trk-c.trk-v`) on the ink band.
- The masthead photographs no longer animate `filter` while you scroll. An ink veil (`.room-ph::before`) fades in instead, which the compositor can run.
- On phones, `scroll-padding-bottom` keeps focus and anchors above the bottom bar.
- With reduced motion, the fan keeps its shape. Only the pointer depth stops.
- Cache tags are `?v=v8`.

## v7 parts

- **Room masthead.** `<div class="room" id="room" style="--op:50% 40%">` holds `.room-ph` (one photograph, cover, with `--op` as its focus point) and `.room-t` (h1, lede, buttons). Watch's room is `section.room.room-screen#screen`; its `.room-ph` carries `data-screen`, so tapping a frame still changes it. Experience adds `nav.room-board` (set `--cols` to the number of links) under its room.
- **Light track.** `<ol class="trk" role="list" style="--n:4">`, then `<li style="--i:0">` counting from 0, each holding `p.trk-n` (the number), an optional `div.ph.trk-ph` (a photograph; `.trk-poster` shows the poster whole, `.trk-no` sets the member number in type), `h3` and `p`. Add `.trk-c` for the compact size without photographs, and `.trk-v` to keep it vertical at every width (Watch's ticket panel). From 900 px the stops sit side by side; below that they run down a vertical rail.
- **Bands.** `section.bnd.bnd-ink` or `.bnd-frame`, with `.bnd-in` inside. Each band sets its own colours, buttons and focus ring, and clips at its own edges.
- **Directory.** `nav.craft-list` holds one link per craft: `b` for the name, `span.ph` for its photograph. `ul.stages` is the empty index. `.list7` holds the form and `.list-side`, the live preview (`[data-me]`, visible from the start) and a photograph.
- **Unused after v7.** The `.stk` stacking-card rules and the old `.mast` and `.board` masthead rules are still in `site.css`, but no page uses them.
- **Cache tags.** Every page loads `site.css`, `v7.css`, `config.js` and `site.js` with `?v=v7`.

## v6 parts

- **Stacking cards.** Markup: `<ol class="stk" role="list" style="--n:4">`, then one `<li class="stk-i" style="--i:0">` per step, counting from 0. Each card holds `.stk-pic` (a photograph, or `.stk-no` for the type panel) and `.stk-t` (`p.stk-n` with the step number, `h3`, `p`). Set `--n` to the number of cards; the offsets and scales come from `--i` and `--n`.
- **Footer.** `footer.foot > .foot-in` holds three parts: `p.foot-line` (the sign-off line), `.foot-row` (`nav.foot-nav` with the five pages and `p.foot-reach` with Instagram, email and the hidden WhatsApp link), and `.foot-end` (logo, `p.foot-meta`, the Privacy link and `details.foot-cr`, the "Photo credits" disclosure with the page's photographers). From 768 px wide and 640 px tall the footer is `position: sticky; bottom: 0`, so the page lifts off it at the end. `site.js` adds `.open` to the footer while the credits are open, so a long list scrolls normally.
- **Strip controls.** `site.js` adds `div.strip-ctl` after every `.strip` with two or more items: Previous and Next buttons (`button.sbtn`, named after the section's heading). The ends use `aria-disabled`, not `disabled`, so keyboard focus stays on the button. The controls hide when the strip does not overflow. A mouse can also drag a strip; a drag longer than 6 px does not count as a click.
- **Cache tags.** Every page loads `assets/css/site.css?v=v6` and `assets/js/site.js?v=v6`. Change the tag on all 9 pages when either file changes. Photographs keep `?v=v5`.

## Pictures and credits

- Photographs: `assets/img/<slug>-800.webp` and `<slug>-1600.webp` (some sources stop at 1024 px). Served with `srcset`, fixed sizes and lazy loading below the first screen.
- Every photograph has a record in `assets/credits.json`: file, sizes, subject, source page, author, licence and its link, the date the licence was checked, whether people can be recognised, the pages that use it (`used_on`, as `page#section`), its alt text and its grade. The Credits page and each page's footer are built from the same facts. A footer names the page's photographers in the order their photographs appear.
- No photograph appears twice on one page (Home has 38 different ones, the club poster included). Two repeats are deliberate. On Watch, the frame on the screen is also in the strip below it. On Wear, the club poster hangs as the product and again on the wall of street posters.
- Licences used: CC BY, CC BY-SA, CC0 and Public Domain Mark. No NC or ND licences.
- To replace a photograph with the club's own, keep the file names and sizes, then remove or update its record in `credits.json` and on the Credits page.
- Share image: `assets/img/og.jpg`, 1200 x 630, made from the brand type and one credited photograph.

## Changing content

Most content is written straight into the HTML. Three parts read from a data block on their page. While a list is empty, the page shows an honest empty state.

| What | Where |
|---|---|
| Movie Roulette poll | `experience/index.html`, `#poll-data` |
| Directory listings | `directory/index.html`, `#people-data` |
| Watch | `watch/index.html`, `#watch-data` |

The shapes are the same as in version 3 (see `../site/README.md`). Names and titles in Telugu, Devanagari or Urdu script are tagged with the right `lang` and get room above and below.

Events are tickets, links that fill things in (`?act=`, `?want=`, `?q=`), Wear orders and the Story card all work as in version 3.

Two views can be linked to: `watch/index.html?frame=3` opens with the third frame on the screen, and `wear/index.html?side=front` opens on the front of the tee. Tapping a frame or a side updates the address without adding history entries.

## Settings

`assets/js/config.js`, unchanged from version 3: `formEndpoint` (empty: forms open an email with every answer filled in), `whatsapp` (empty: no WhatsApp buttons) and `siteUrl`.

## Running it locally

From the `nobody` folder:

```
python -m http.server 4319 --bind 127.0.0.1 --directory site-v4
```

Then open http://127.0.0.1:4319. The project's `.claude/launch.json` has the same command under the name `site-v4`.

## Measured on 10 December 2026 (after the pass-4 fixes)

| Check | Result |
|---|---|
| Layout shift (CLS), Slow 4G, cache off | 0 on all 16 loads (8 pages at 390 and 1440 px) |
| Largest paint (LCP) | 1.55 to 2.07 s at 390 px with 4x CPU slowdown; 1.39 to 1.64 s at 1440 px |
| Sideways scroll | None from 305 to 1920 px, on 9 pages at 9 widths |
| Touch targets | All at least 44 x 44 px |
| Keyboard | Every stop on all 9 pages (332 at 390 px) has a focus ring of at least 3:1 against what is behind it |
| Press and hover | Every control answers a press; hover only for mouse pointers |
| Screen-reader tree | One h1 per page, no skipped heading levels, no unnamed control, no empty list items (Chrome's accessibility tree, read in order; not a live screen reader) |
| Text over the Watch screen | At least 15.3:1 on every frame |
| Without JavaScript | Every page reads in full |
| Home first screen on a phone | 27 words |

After the v6 effects pass (11 December 2026): still no sideways scroll on 9 pages at 9 widths, every target at least 44 px, no console errors, and CLS of 0.0022 or less. Home's LCP is 2.35 to 2.41 s at 390 px and 2.42 to 2.72 s at 1440 px (median 2.48 s) on Slow 4G with the cache off. Focus rings are at least 3:1 on every stop tested. The details are in `../audit/v4-skill-audits/14-v6-effects.md`, under "Results".

The full record of the four audit passes is in `../audit/v4-skill-audits/` (start with its `README.md`).

## Before going live

1. Everything in version 3's list still applies: the domain, forms and privacy, and the open questions (Nights cadence, the WhatsApp number, merch prices and sizes, the Katyayani & Co. label).
2. Photographs of the real tees for the two marked slots on Wear.
3. The club's own photographs, to replace the credited ones as they come.
4. Telugu, Devanagari and Urdu fonts, once listings in those scripts exist.
