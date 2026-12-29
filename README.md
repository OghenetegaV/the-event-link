# The Event Link

Company website, built with Next.js, TypeScript, Tailwind CSS, Motion and Lucide icons.

    npm install
    npm run dev      # http://localhost:3000
    npm run lint
    npm run build

- Contact details, social links, prices and form choices: `src/lib/site.ts`
- Services, event types, concepts, process and FAQ: `src/lib/content.ts`
- Brand colours and motion: `src/app/globals.css`
- Product mockups: `src/components/mockups/`
- Photos: `src/assets/photos/`, with sources in `CREDITS.md` there. Replace a file using the same name to swap a photo
- Logo: `src/assets/logo/`, `src/components/logo.tsx` and `src/app/icon.svg`

## Before going live

1. Copy `.env.example` to `.env.local` and fill it in. The inquiry form shows an error until all three email settings are present.
2. Set the same values on the hosting provider, with `NEXT_PUBLIC_SITE_URL` as the real address.
3. Fill in the contact details and social links in `src/lib/site.ts`, or set `showPlaceholders` to `false`.
4. Review the prices, privacy policy and terms.

`archive/automark-version.tar.gz` holds the earlier design.

## Project recordings

Each finished concept is shown as two screen recordings, a scroll through the site and its best moment on a phone. They live in `public/recordings/` as `<name>.mp4` with a `<name>.jpg` still, and are placed in `src/components/concepts.tsx`. The laptop clip is 1280 by 800 and the phone clip 540 by 1108. Replace a file using the same name to swap it.

## The Ever After (wedding concept)

- Demo: `/ever-after`. Planner's workspace: `/ever-after/planner`. Case study: `/work/the-ever-after`.
- Pages are in `src/app/ever-after`, everything else in `src/ever-after`.
- `logic.ts` holds the guest list rules and `logic.test.ts` checks them. Run `npm test`.
- `seed.ts` holds the sample guests. `store.ts` keeps each visitor's changes in their own browser. To run a real wedding, replace `store.ts` with calls to a server that applies the same rules, checks who is signed in and sends the messages.
- `public/ever-after/sw.js` keeps opened invitations and passes working offline. It only runs in production builds.
- Picture and map credits are at `/ever-after/credits`. The OpenStreetMap credit must stay.

## Nexus Summit (conference concept)

- Demo: `/nexus`. Organizer: `/nexus/control`. Case study: `/work/nexus-summit`.
- Pages are in `src/app/nexus`, everything else in `src/nexus`.
- The summit reads as a real organizer's site. Notes about the concept, the roles to try and the sample codes sit behind the small "Concept" button at the edge of every page (`demo-guide.tsx`), and the footer's small print says it's a concept.
- Design: a deep green-black site on a fine grid, with mint highlights, tight bordered cards and pale sections in between. The layout follows a Dribbble reference the client chose (ZeBeyond, by Phenomenon Studio); the code, pictures and words are our own. The styles are in `nexus.css`.
- `logic.ts` holds the rules for registration, the programme and sharing, and `logic.test.ts` checks them. Run `npm test`.
- `programme.ts` holds the sessions, speakers and partners. `people.ts` makes the sample attendees.
- `src/assets/nexus/speakers/` holds the speakers' portraits, named by speaker id. They're AI-generated (Higgsfield Soul 2.0), and the site says so in its footer.
- `venue.ts` is the floor plan. The 3D building (`venue-scene.ts`) and the flat plan are both drawn from it.
- `store.ts` keeps each visitor's changes in their own browser. A real summit needs a server that applies the same rules, checks who is signed in and sends the messages.
- `public/nexus/sw.js` keeps an opened schedule and pass working offline. It only runs in production builds.
- Sample codes: attendee `MAYA-2K7Q`, speaker `SPK-OSEI`, exhibitor `EXH-BRAMB`, sponsor `SPN-NORTH`, VIP invitation `VIP-NEXUS27`.

## EntryPoint (check-in concept)

- Door screen: `/entrypoint/door`. Supervisor: `/entrypoint/supervisor` (PIN `2580`). Live arrivals: `/entrypoint/live`. A guest's pass: `/entrypoint/pass/<code>`. Case study: `/work/entrypoint`.
- Pages are in `src/app/entrypoint`, everything else in `src/entrypoint`.
- Design: a bright, high-contrast door screen where the answer fills the screen (green admit, amber wait, red stop, each with an icon and a word), and a navy operations screen for the organizer. The styles are in `entrypoint.css`.
- `logic.ts` holds the door rules and `logic.test.ts` checks them. Run `npm test`.
- `guests.ts` makes the 2,000 invented guests and the sample passes. The evening starts at 19:06 and plays forward; the crowd's arrivals come from each guest's planned time, and only the visitor's own actions are saved.
- `store.ts` keeps each visitor's changes in their own browser. A real evening needs a server that signs each pass with a secret, gives each device its own sign-in and has the final say when two doors scan the same pass.
- `camera.ts` reads QR codes with the device's camera. With two devices, open a pass on one and scan it with the other.
- The sample passes and the no-signal steps sit behind the "Concept" button (`guide.tsx`).
- Links can open the door on a chosen moment: `/entrypoint/door?show=nominee` (also `vip`, `used`, `copied`, `cancelled`, `guest`), `?door=vip-1&show=guest`, `?tab=find`, `?tab=walk`.

## Control Room (event operations concept)

- Overview: `/control-room`. Workspaces: `/control-room/team`, `/vendors`, `/programme`, `/guests`, `/budget`, `/map` and `/what-if`. Case study: `/work/control-room`.
- Pages are in `src/app/control-room`, everything else in `src/control`.
- Design: a warm paper background, a dark sidebar, serif headings and one blue for selection. Red, amber and green are kept for status, and always come with a label. The styles are in `control.css`.
- `data.ts` holds the invented festival: 14 people, 10 suppliers, 13 deliveries, 38 tasks, 16 sessions and 8 budget lines. It's always Tuesday 8 February 2028 at 14:20.
- `logic.ts` holds the rules and `logic.test.ts` checks them. Run `npm test`. Alerts are worked out from the data, so fixing the cause clears the alert. The what-if tool reads the same links between tasks, deliveries, sessions and rooms, and changes nothing by itself.
- `model.ts` has the table of what each of the six roles can see and change. Switch role in the "Concept" panel (`guide.tsx`).
- `site-scene.ts` draws the 3D site with Three.js. `map.tsx` puts a labelled list beside it and shows text only if 3D isn't available.
- `store.ts` keeps each visitor's changes in their own browser. A real system needs a server with a sign-in for each person, so each role's limits are enforced there, plus email or chat delivery for alerts.
- The team portraits in `src/assets/control/team` are AI-generated. The Concept panel and the case study say so.
- Links can open a chosen moment: `/control-room/team?open=t-led`, `/vendors?open=falcon`, `/programme?open=s-change`, `/what-if?kind=late&delivery=d-led` (also `kind=speaker&speaker=imani`, `kind=zone&zone=stage`, `kind=surge`, `kind=behind`).

## Beyond the Venue (online exhibition concept)

- Home: `/beyond`. 3D exhibition: `/beyond/explore`. List: `/beyond/exhibits` and `/beyond/exhibits/[id]`. Also `/beyond/programme`, `/beyond/visit` and `/beyond/exhibitors`. Case study: `/work/beyond-the-venue`.
- Pages are in `src/app/beyond`, everything else in `src/beyond`.
- Design: a daylight gallery. Paper background, black type in Archivo, and colour only on the six rooms and the work. The styles are in `beyond.css`.
- `data.ts` holds the invented exhibition: 12 makers, 12 exhibits, 4 partners, 6 speakers, 8 sessions and 3 lounge tables. It's always 6 May 2028 at 14:40 UTC, and times are shown in the visitor's own time zone.
- `logic.ts` holds the rules and `logic.test.ts` checks them. Run `npm test`.
- `forms.ts` builds the twelve objects in code with Three.js, so there are no model files. `viewer.ts` is the turntable on an exhibit's page. `world.ts` is the whole exhibition: six rooms round an atrium, with a camera that only rests on the plan, a room or one exhibit.
- `stage.tsx` hosts the 3D scene and shows a fallback if WebGL can't start. Everything in the scene is also an ordinary button or link, and the list pages work without 3D.
- `store.ts` keeps each visitor's changes in their own browser. A real exhibition needs a server with sign-in, storage and review for exhibitors' 3D models, a video service for live sessions, and email delivery.
- The stills in `src/assets/beyond/exhibits` are taken from the 3D models. The speaker portraits in `src/assets/beyond/speakers` are AI-generated, and the footer, the Concept panel and the case study say so.
- The exhibitor's desk opens with `studio@nordandnook.example`. Things to try are in the "Concept" panel (`guide.tsx`).
- Links can open a chosen moment: `/beyond/explore?space=showcase`, `/beyond/explore?exhibit=tide`, `/beyond/exhibits?space=gallery`, `/beyond/exhibits?q=lamp`.
- `public/recordings/beyond-walk.mp4` is the film on the programme page, recorded from the 3D exhibition.
