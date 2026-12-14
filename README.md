# AFTERHOURS

**The city, after dark.** A nightlife and city-discovery app with a social layer. Explore 48 cities (college towns and major metros), find restaurants, bars, music venues and hangouts, plan your night stop by stop, plan with friends, and see where your friends are headed.

Built with React 18, React Router 7, TypeScript, Vite, Tailwind CSS, Lucide icons, Leaflet (via react-leaflet), Framer Motion and Zustand. No backend and no API keys.

> **This is a demo build.** All user accounts other than yours, all friend locations and plans, all events and most venues are sample data. Nobody receives your friend requests, location, posts or votes. See [What's real and what's demo](#whats-real-and-whats-demo).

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

### Discovery

| Page | Route | What it does |
|---|---|---|
| Explore | `/` | Rotating hero for featured cities, a "who's out tonight" strip, college towns, the Edit, categories, collections and a planner preview |
| Cities | `/cities`, `/city/:id` | 28 college towns and 20 major cities with search and All/College/Major tabs. Each city page shows its university, a description, featured spots, food, music, attractions, hangouts, a map and nearby cities |
| Venue map | `/map?city=` | Full-screen map of places with category filters, search and a saved-only toggle |
| Discover | `/discover` | Search and filter by city, type, price and vibe, with sorting. Filters live in the URL |
| Place | `/place/:id` | Details, insider tip, map, plus "I've been here", "Interested", check-in, which friends are planning or interested, and events at the venue |
| Night Planner | `/planner` | Drag to reorder, edit times and notes, timeline and route views, total spend, save and copy |
| Surprise Me | `/surprise` | Generates a whole night from a city, vibe, budget and stop count |
| Saved | `/saved` | Saved places, saved nights and recently viewed |

### Social

| Page | Route | What it does |
|---|---|---|
| Social Map | `/social-map` | Friends' sample live locations, planned destinations, places they're interested in, events and popular spots, each as its own layer. Click a friend for a profile preview. Includes location-privacy controls |
| Friends | `/friends` | Search people, send/accept/decline requests, and create private friend groups |
| Activity feed | `/feed` | Plans, discoveries, check-ins, events and achievements from you and friends. Like, comment and check in |
| Leaderboards | `/leaderboards` | This week, places explored, cities visited, events, social activity, by city and all time. Scope to friends, a friend group or everyone |
| Events | `/events`, `/event/:id` | Concerts, university events, sports, festivals, entertainment and social events. Filter by city, date, category and price; RSVP "Going" or "Interested" |
| Profile | `/profile`, `/u/:id` | Photo (upload), username, bio, university, hometown, favorite cities, stats, badges, places explored, friends and recent activity |
| Group plans | `/planner/groups`, `/planner/group/:id` | Invite friends, suggest spots, vote, share vibe and budget preferences, see estimated group spend, lock in a final itinerary and send it to your Night Planner |

### Location privacy

- Location sharing is **off by default** and has to be turned on explicitly.
- You choose who can see it: all friends, selected friends, or nobody.
- A one-tap **Pause** button is always visible on the Social Map.
- You share a **venue** you pick, or an approximate device location rounded to about 1 km. An exact position is never stored.
- Nothing is tracked or updated in the background, and without a backend nothing leaves the browser.

### Points and badges

Visit a new city +50, RSVP "Going" to an event +25, create a plan +15, explore a new place +10, save a destination +5. Badges: First Night Out, City Explorer, Night Owl, Weekend Warrior, Road Tripper, Local Legend, Tastemaker, Master Planner and Social Butterfly.

## What's real and what's demo

- **Venues.** Restaurants, bars and music rooms are fictional demo listings, labeled **Demo** in the UI with "(demo listing)" in their address. Public landmarks (stadiums, parks, monuments) are real and labeled **Real**; their coordinates are approximate.
- **City visuals.** The original five cities and a few others use Unsplash photos. The rest use generated skyline illustrations in each university's or city's colors, labeled "Illustration". Add real, licensed photos through the `images` field in `src/data/cities.more.ts`.
- **People.** Every account except yours is a demo account, marked **Demo**. Their locations, plans, stats, posts and votes are sample data. Friend requests you send stay pending; a clearly labeled "Simulate accept (demo)" button lets you try the full flow.
- **Events.** Every event is invented and labeled **Sample**. None are confirmed real events.

## Architecture

```
src/
  models.ts              social data models (users, friendships, sharing, events, plans, achievements)
  data/                  cities and places (core + expansion)
  data/demo/             demo users, sample statuses, feed seed, sample events
  services/events.ts     EventsProvider interface + sample provider
  lib/achievements.ts    points rules, badges, stats computed from a points ledger
  store/useStore.ts      favorites, current night, saved nights  -> localStorage "afterhours:v1"
  store/social.ts        profile, friends, groups, sharing, feed, points, group plans -> "afterhours:social:v1"
```

UI components read data only through the stores and the `events` provider. To move to a real backend:
- replace the actions in `store/social.ts` with API calls (the models stay the same);
- implement `EventsProvider` against a real events API and export it from `services/events.ts`.

Profile → **Reset social data** restores the starting sample without touching saved places and nights.

## Deploying

`vercel.json` is included. On Vercel choose **Add New → Project**, import this repository and deploy; Vercel detects Vite and needs no environment variables. Deep links such as `/city/miami` work because every path is rewritten to `index.html`.

## License

[MIT](LICENSE). Venue names, demo accounts and events in `src/data` are fictional sample content.
