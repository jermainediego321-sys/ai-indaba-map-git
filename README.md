# Sasol AI Indaba 2.0 - Sasolburg 3D venue map

A responsive, framework-neutral Web Component built from the supplied event-planning PDF for **3 December 2026**. It combines the overall venue plan, the named exhibitor-stand layout, and the hackathon/catering/registration detail into one navigable 3D scene.

![3D venue map preview](docs/preview.png)

## Included

- Interactive WebGL 2 venue model with orbit, pan, zoom, pointer and touch controls
- 34 individually selectable, named exhibitor stands
- Searchable destination list and camera presets
- Selectable program, food, arrival, parking, facility and safety zones
- `locationselect` custom event for app integration
- Shadow DOM styling and a responsive mobile layout
- Source, two self-contained browser bundles, demo and preview images
- **No runtime libraries, CDN calls or external image assets**

## Quick start - no framework

Host the package from a web server, then load the prebuilt classic bundle:

```html
<script src="./dist/ai-indaba-map.iife.js"></script>
<ai-indaba-map style="display:block;width:100%;height:720px"></ai-indaba-map>
```

Do not open the demo directly with `file://`; browsers require a local HTTP server for module imports.

## ESM / bundler integration

```js
import './dist/ai-indaba-map.js';

const map = document.querySelector('ai-indaba-map');
map.addEventListener('locationselect', (event) => {
  console.log(event.detail.id, event.detail.name);
});

map.focusLocation('registration');
// Other examples: exhibition, main-stage, hackathon, stand-sasol, stand-ibm, stand-dell ...
```

```html
<ai-indaba-map id="venue-map" style="display:block;height:720px"></ai-indaba-map>
```

The custom element works in vanilla JavaScript and in React, Angular, Vue, Blazor or other frameworks that can host a standard browser custom element.

## Run the included demo

```bash
npm run build
npm run serve
```

Then open `http://localhost:4173/demo/`.

The build script uses only Node.js. It combines the editable data and component source into `dist/ai-indaba-map.js` and `dist/ai-indaba-map.iife.js`; no package installation is required.

## People on the map

76 animated low-poly figures walk the site's walkways, sit at the hackathon tables and main-stage seating, queue at registration, and stand at catering and the food trucks. Hover a figure to see a name tag; click one (or pick it under **People** in the destination list) to open their name and role and have the camera follow them. Panning with Shift + drag stops the follow.

The names in `src/map-data.js` (`people`) are **sample names**. Replace them with real attendees, with their consent, before publishing. Each entry has `first`, `last`, `role` and `where` (a seat area such as `hackathon-seat`, or `path:<id>` for a walking route defined in `walkPaths`). Walking is switched off for users who have "reduce motion" turned on.

### Easter eggs

A clicked person also says something: a short speech bubble under their details, mostly nudging people to try an AI agent on ai.sasol.com. The lines are in `quips` in `src/map-data.js`, keyed by `where` (people in the same spot take the lines in turn; `default` covers everyone else). Give a person a `quip: '...'` field to override. When you replace sample names with real people, make sure they are happy with the line they get.

## Hackathon room

`hackathon/index.html` is a separate 3D page of the hackathon room: 6 team tables with 8 chairs each, 48 builders at laptops (typing, discussing, pointing, thinking and celebrating), a spinning prototype on each table, 6 walking mentors, whiteboards, a coffee station and the main screen. Click a table for the team's project and members, or a person for their name, role and what they are doing.

- Teams, projects and names: `src/hackathon-data.js` (sample names - replace with real participants, with their consent).
- Easter-egg speech bubbles: `quip` on each crew member and judge, and `quips: [...]` on each team (handed out to the members in turn), in `src/hackathon-data.js`.
- Room layout and behaviour: `src/hackathon-room.js`.
- `npm run build` produces `dist/hackathon-room.js`, which reuses the venue map's styling and 3D engine from `src/ai-indaba-map.js` (between the `ENGINE START` and `ENGINE END` markers).
- On GitHub Pages it is published at `https://<your-username>.github.io/<repository-name>/hackathon/`. The venue map page links to it.

## Public API

### Methods

- `focusLocation(id)` - select and fly to a location or numbered stand
- `resetView()` - restore the full-site camera
- `getLocations()` - return serializable destination metadata

### Selection event

```js
map.addEventListener('locationselect', ({ detail }) => {
  // detail: { id, name, category, description }
});
```

## Customising locations

Edit `src/map-data.js`, then run `npm run build`. The venue objects are data-driven. Exhibition assignments can be added to the 34 stand records when those names become available.

## Source interpretation and accuracy

The geometry is an app-ready **visual interpretation**, not a survey, CAD drawing, emergency plan or construction model. Relative placement follows the supplied PDF. Labels and explicitly stated capacities/dimensions are preserved, while unlabelled distances, elevations, object heights and landscaping are approximate. Validate final routing, accessibility, emergency and operational information with the event and site teams before attendee-facing deployment.

## Browser support

A current WebGL 2-capable version of Chrome, Edge, Firefox or Safari is required. The component displays a clear compatibility message if WebGL 2 is unavailable.

## Hosting on GitHub Pages

The repository root contains `index.html`, which loads `dist/ai-indaba-map.js`, so GitHub Pages can serve the map as-is. No build step runs on GitHub, so run `npm run build` and commit `dist/` after every change. In the repository, go to **Settings > Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`, and save. The map is then published at `https://<your-username>.github.io/<repository-name>/`.

## 2D map (static)

`map-2d/index.html` shows a non-interactive 2D venue map (`map-2d/ai-indaba-2d-map.svg`, plus a PNG copy). It is generated from `src/map-data.js` with `npm run build:2d`.

## Exhibitor stands and main stage (1 Dec 2026)

Stand names and positions are in `hallStands` in `src/map-data.js` (plan-pixel coordinates from the exhibitor floor plan). Both the 3D and 2D maps read them. The main-stage screen artwork is `STAGE_SCREEN_IMAGE` in the same file, and the speaker is the first entry in `people` (`where: 'stage-speaker'`).
