# AGENTS.md

Instructions for generating new vacations in this repository.

## Travelers & Origin

Unless the user specifies otherwise, plan every trip for:

- **Tayler** (38 years old)
- **Tucker** (14 years old)
- **Abram** (12 years old)
- **Home base:** Des Moines, IA metro (measure drive times from here; primary home airport is Des Moines International Airport — **DSM**).

Design activities, hikes, downtime, and dining with a parent and two teens/tweens in mind. Include `lists` entries for `Tayler`, `Tucker`, and `Abram` in `packing.json`.

## Travel & Budget Preferences

- **Value over proximity:** Prefer driving a little extra if it saves significant money—for example, staying in gateway towns, cabins, or suite hotels outside a national park instead of expensive in-park lodging. Call out budget-friendly alternatives or areas in lodging descriptions when helpful.
- **Road trip vs. flying (from Des Moines, IA metro):**
  - Road trips are fine when the drive from Des Moines can be completed in **2 days each way**, ideally broken up with an interesting stop or activity along the route.
  - When drive time from Des Moines **exceeds 16 hours each way**, prefer **flying from DSM and renting a car**. Suggest convenient gateway airports (including open-jaw routes when they reduce backtracking).
- **Daily pacing:** Keep travel days realistic (include drive times, meal breaks, and supply/grocery stops). Use `skip: true` for optional extensions or longer side trips so they appear in the Alternates tab rather than overloading the main schedule.

## Where Vacation Data Lives

Each vacation is registered in `public/vacations.json` and stored in its own folder under `public/<folderName>/`. The app (`src/hooks/useVacationData.ts`) fetches **all four JSON files** for every trip and fails to load the vacation if any one is missing:

1. `public/<folderName>/events.json`
2. `public/<folderName>/lodging.json`
3. `public/<folderName>/dining.json`
4. `public/<folderName>/packing.json`

### 1. Register in `public/vacations.json`

Append an entry matching `Vacation` in `src/types.ts`:

```json
{
  "id": "trip-slug",
  "title": "Destination Title",
  "description": "Concise summary including trip length, season/dates, travel mode (road trip vs. fly-and-drive), and lodging strategy.",
  "startDate": "YYYY-MM-DD",
  "folderName": "trip-slug",
  "status": "planning"
}
```

Use `status` to classify each trip: `"planning"` for potential trips still being considered, `"active"` for confirmed/upcoming trips (default if omitted), and `"archived"` for past trips kept for reference.

### 2. `events.json`

Array of `VacationEvent` objects for activities, driving legs, and flights (put overnight stays in `lodging.json` and restaurants/picnics in `dining.json`).

- Use unique string IDs prefixed with the trip slug/code (e.g., `ca-d1-1`, `fl-d2-alt-1`).
- `type`: `'activity' | 'flight' | 'driving'` (the type union also supports `'hotel'` and `'dining'`, which are normally placed in their dedicated files).
- `dayNumber`: 1-indexed relative to `startDate`.
- Times (`startTime`, `endTime`, `earliestStart`, `latestStart`): 24-hour `HH:mm` format (e.g., `"08:00"`, `"14:30"`).
- `duration`: Hours as a number (decimals allowed, e.g., `0.75` for 45 min). Events without a `startTime` chain automatically from the previous event's end time, starting at `08:00` each day.
- `priority`: Set `priority: 1` for must-do activities (highlighted with a star icon in the UI).
- `skip`: Set `skip: true` for optional backup/alternate activities; they are excluded from the main itinerary and shown in the Alternates tab.
- `coordinates`: `[latitude, longitude]` decimal pair. Always include when known—it powers map links and weather forecasts in the UI.
- `location` / `address` / `description`: Human-readable details shown in the card and modal.
- `details`: Optional `Record<string, string>` of key-value pairs (e.g., `Distance`, `Difficulty`, `Elevation Gain`, `Reservation`, `Tip`).

### 3. `lodging.json`

Array of hotel/cabin stay objects. `useVacationData.ts` automatically expands each entry into `nights` separate `type: 'hotel'` events (`${id}-night-1`, `${id}-night-2`, etc. when `nights > 1`).

Required/common fields:

- `id`: Unique string ID (e.g., `ca-lodging-1`)
- `title`: Display name of the stay
- `dayNumber`: Check-in day (1-indexed)
- `nights`: Number of nights
- `freeBreakfast`: Boolean
- `earliestStart` / `latestStart`: Check-in window in `HH:mm` (e.g., `"15:00"` / `"22:00"`)
- `location`, `address`, `coordinates`: `[lat, lng]`
- `description`: Notes on drive time to main attractions, amenities, and lower-cost alternatives

### 4. `dining.json`

Array of `type: 'dining'` objects displayed in the Dining tab (not merged into the main itinerary).

Common fields:

- `id`: Unique string ID (e.g., `ca-dining-d2-dinner`)
- `type`: `"dining"`
- `title`: Meal and place (e.g., `"Dinner — Canyon Bar and Grill"` or `"🧺 Picnic Lunch — Cook's Meadow"`)
- `dayNumber`, `startTime`, `duration`
- `location`, `address`, `coordinates`
- `description`
- `details`: e.g., `Meal`, `Cuisine`, `Reservation`, `Tip`

### 5. `packing.json`

Object matching `PackingData` in `src/types.ts`:

```json
{
  "each": ["Items every traveler should pack"],
  "family": ["Shared gear, passes, permits, and supplies"],
  "lists": [
    { "person": "Tayler", "items": [] },
    { "person": "Tucker", "items": [] },
    { "person": "Abram", "items": [] }
  ]
}
```

Tailor `each` and `family` to the specific season, weather, terrain, and activities (e.g., park passes, rain/sun protection, fishing licenses/tackle if fishing is planned, offline maps for low-service areas).

## Verification

After adding or modifying a vacation:

1. Confirm all four JSON files exist in `public/<folderName>/` and parse cleanly as valid JSON.
2. Confirm IDs are unique within each file and `dayNumber` values align with `startDate`, `lodging.json` `nights`, and the trip description.
3. Confirm `packing.json` includes `lists` entries for `Tayler`, `Tucker`, and `Abram`.
4. Confirm driving legs from the Des Moines, IA metro stay within the 2-day / 16-hour-each-way guideline (or explain why flying from DSM was chosen instead).
