# AFTERHOURS

**The city, after dark.** A premium nightlife and city-discovery app: explore five cities, find restaurants, bars, music venues and experiences, plan your night stop by stop, or let the Surprise Me generator roll one for you.

Built with React 18, TypeScript, Vite, Tailwind CSS, Lucide icons, Leaflet (via react-leaflet), Framer Motion and Zustand. No backend and no API keys.

## Run it

```bash
npm install
npm run dev        # http://localhost:5180
```

```bash
npm run build      # type-check and build to dist/
npm run preview    # serve the production build
```

## Features

| Page | Route | What it does |
|---|---|---|
| Explore | `/` | Cinematic hero that rotates through featured cities, with a live local clock, the Edit, categories, collections and planner preview |
| Cities | `/cities`, `/city/:id` | Each city gets a hero, stats, "start here" picks, category and neighborhood filters, a map with a synced list, and links to other cities |
| Map | `/map?city=` | Full-screen Leaflet map with category-colored pins, multi-select category filters, search, a saved-only toggle and an info card on pin click |
| Discover | `/discover` | Search plus filters for city, type, price, vibe and saved-only, with sorting. All filters live in the URL, so results can be shared |
| Place | `/place/:id` | Photo gallery, story, insider tip, address, hours, spend, best time, a mini map with directions, and nearby and similar places |
| Night Planner | `/planner` | Add stops; reorder them by dragging or with the arrows; edit times and notes; set date and party size. Includes Build, Timeline and Route (numbered map path) views, total spend, auto-timing, copy itinerary and save |
| Surprise Me | `/surprise` | Pick a city, vibe, budget and number of stops. Slot-machine reels spin and lock in one by one, with a confetti finish. Hold stops, re-roll single stops, save the night or send it to the planner |
| Saved | `/saved` | Favorite places (filter by city), saved nights and recently viewed |

Favorites, the current night, saved nights and history are stored in `localStorage` under the key `afterhours:v1`.

## Data and images

- `src/data/places.ts` holds 50 places, 10 per city. **Restaurants, bars, venues and experiences are fictional**, placed in real neighborhoods. Landmarks such as Brooklyn Bridge, Griffith Observatory, Sky Garden and Tower Bridge are real.
- Photos come from `images.unsplash.com` (no key needed). If an image fails, the next photo for that place is tried, then a generated gradient card in the category's color.
- Map tiles are CARTO's free dark basemap (OpenStreetMap data).

## Deploying

`vercel.json` is included. On Vercel choose **Add New → Project**, import this repository and deploy; Vercel detects Vite and needs no environment variables. Deep links such as `/city/miami` work because every path is rewritten to `index.html`.
