This is **Forge PCs**: a modern PC build planner with compatibility rules, store links, live price snapshots, and community threads.

## Getting Started

Run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available APIs

- `GET /api/catalog`: returns the sample parts catalog
- `POST /api/recommend`: returns a recommendation
- `GET /api/builds`: returns recent saved builds
- `POST /api/builds`: generates + persists a saved build
- `POST /api/prices/refresh`: refreshes live price snapshots (all stores or one store)
- `GET /api/community`: list community threads
- `POST /api/community`: create a thread or post a reply
- `GET /api/community/[id]`: load one thread (posts in order)

Sample body:

```json
{
  "budget": 700,
  "usage": "gaming",
  "wantsWifi": true
}
```

## Next Milestones

- Swap sample catalog with a real parts database
- Add user accounts and saved builds
- Connect to an LLM prompt layer for natural-language build generation

## Database Commands

- `npm run db:generate` to regenerate Prisma client
- `npm run db:migrate -- --name <migration_name>` to create/apply schema changes
- `npm run db:seed` to seed starter rows

## Affiliate + Live Pricing

- Set `AMAZON_AFFILIATE_TAG` in `.env` to append your Amazon affiliate tag.
- Use **Refresh Live Prices** in the UI (or call `/api/prices/refresh`) to update cached prices from store pages.

## Community (threaded builds)

- Open `/community` to browse threads, start a topic, and reply in a nested thread.
- From the builder, use **Post build to community** to publish the current parts list with the thread.

## Theme (dark / light)

- Default theme is **dark** (charcoal-style background, matches the dark logo).
- Use the sun/moon control in the header to switch modes. **Light mode** uses your light-background logo automatically.
- Preference is stored in `localStorage` under the key `forge-pcs-theme`.

## Preview on iPhone (no special in-app frame)

- **Real device:** With dev server running, open the Network URL shown in the terminal (same Wi‑Fi as your PC), e.g. `http://<your-pc-lan-ip>:3000`, in Safari on the iPhone.
- **Desktop simulation:** Chrome or Edge → F12 → **Toggle device toolbar** (Ctrl+Shift+M) → pick iPhone model and rotate as needed.
- A future native iOS app would use something like **Capacitor** or **React Native** wrapping this UI; the responsive layout is the same idea.

## Part images

- Default icons live under `public/parts/` (one SVG per part type). Optional per-part photos: set `imageUrl` on catalog entries (HTTPS) to show a product shot instead.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
