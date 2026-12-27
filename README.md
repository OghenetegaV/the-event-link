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

## The Ever After (wedding concept)

- Demo: `/ever-after`. Planner's workspace: `/ever-after/planner`. Case study: `/work/the-ever-after`.
- Pages are in `src/app/ever-after`, everything else in `src/ever-after`.
- `logic.ts` holds the guest list rules and `logic.test.ts` checks them. Run `npm test`.
- `seed.ts` holds the sample guests. `store.ts` keeps each visitor's changes in their own browser. To run a real wedding, replace `store.ts` with calls to a server that applies the same rules, checks who is signed in and sends the messages.
- `public/ever-after/sw.js` keeps opened invitations and passes working offline. It only runs in production builds.
- Picture and map credits are at `/ever-after/credits`. The OpenStreetMap credit must stay.
