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
