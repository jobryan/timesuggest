# timesuggest

Fast natural-language **date/time suggestions** for remind, snooze, and schedule UIs.

Zero dependencies. Tuned for keyboard typeahead — including compact forms like `8a`, `830`, and `thur9`.

**Live demo:** [jobryan.github.io/timesuggest](https://jobryan.github.io/timesuggest/)

```bash
npm install timesuggest
```

```js
import { suggest } from 'timesuggest'

const results = suggest('thur 9', {
  now: new Date(),
  default_time: { hours: 8, minutes: 0 }
})

// [
//   {
//     formatted: 'on Thursday at 9:00 am',
//     date: Date,
//     sideTitle: 'THU, 9:00 AM',
//     confidence: 0.95,
//     timezoneConverted: false
//   },
//   ...
// ]
```

## Why

Most NL date libraries optimize for **parsing prose**. Remind/snooze UIs need **suggestion typeahead**:

| Input | timesuggest | typical NL parser |
|-------|-------------|-------------------|
| `8a` | 8:00 AM | often rejected |
| `830` | 8:30 AM | often rejected |
| `thur9` | Thursday 9:00 AM | often rejected |
| `in two hours` | now + 2h | sometimes |
| `half an hour` | now + 30m | sometimes |

On a 149-fixture bakeoff (compact clocks, weekdays, relatives, deadlines, DMY, etc.), timesuggest scored **149/149** at ~**0.007 ms**/parse — faster than chrono-node on the same suite.

## API

### `suggest(query, options?) → TimeSuggestion[]`

| Option | Default | Meaning |
|--------|---------|---------|
| `now` | `new Date()` | Reference instant for relatives |
| `default_time` | `{ hours: 8, minutes: 0 }` | Clock when date is known but time omitted |
| `future_offset_ms` | `60000` | Past times snap at least this far ahead |

Each suggestion:

```ts
{
  formatted: string   // left label: "at 8:00 am", "tomorrow", "in 2 hours"
  date: Date          // resolved local Date
  sideTitle: string   // uppercase dual-label side text
  confidence: number  // higher is better
  timezoneConverted: boolean
}
```

### Other exports

- `normalizeQuery(raw)` — typos / phrase rewrites
- `split(input)` — tokenizer
- `expandCompactTime(tokens)` — `830` → `8 : 30`
- `formatSideTitle(date)` — dual-label helper
- `DAY_ABBREV` — weekday abbreviation map

CommonJS: `const { suggest } = require('timesuggest')`

## What it understands

**Compact clocks:** `8a`, `8p`, `830`, `8:30a`, `12am`, `8 30a`  
**Named times:** `noon`, `dinner`, `tonight`, `morning`  
**Relatives:** `tomorrow`, `in 2h`, `in two hours`, `half an hour`, `in 1.5 hours`, `in 1 hour and 30 minutes`, `2 hours from now`  
**Weekdays:** `thur`, `thur9`, `next monday morning`, `friday night`, `nextfri 2pm`, `a week from monday`  
**Deadlines:** `by friday`, `by 5pm`  
**Markers:** `eod`, `eow`, `eom`, `cob`, `later`, `in a bit`  
**Calendar:** `aug 7`, `7th of August`, `15/8` (DMY when day > 12), `2026-08-15`

## Dual-label UI pattern

Command menus often show a phrase on the left and a concrete time on the right:

```
on Thursday at 9:00 am          THU, 9:00 AM
tomorrow                        FRI, 8:00 AM
```

Use `formatted` + `sideTitle` directly.

## Demo

The interactive typeahead demo lives in [`docs/`](./docs/) (same dual-label UI pattern as a remind/schedule command menu).

```bash
npm run demo:sync          # copy src → docs/timesuggest.js
open docs/index.html       # or: npx serve docs
```

GitHub Pages serves `docs/` at https://jobryan.github.io/timesuggest/

## Development

```bash
npm test          # 149 fixtures via node:test
```

## Origin

Extracted from [LiteMail](https://github.com/jobryan/litemail)’s Remind Me work. Behavior is inspired by Superhuman-style remind typeahead (compact clocks, dual labels); this package is original code under MIT — not affiliated with Superhuman.

## License

MIT
