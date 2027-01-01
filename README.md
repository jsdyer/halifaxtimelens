# Halifax Time Lens

Compare Halifax and Dartmouth aerial photographs from 1947 and 1977, then find nearby photographs from the Halifax Municipal Archives index.

<!-- coolcode:guide -->
Open a named harbour viewpoint to compare three matched image extracts, browse dated archive photographs and return to the same place in the map. Start with Cogswell and Scotia Square to compare the blocks before clearance with the 1977 mosaic, then open the 1961 photograph and the later demolition view. At the ferry terminal, see the closest 1955 and 2001 archive references within one kilometre, show the indexed points on both maps, and save references to a downloadable GeoJSON notebook.
In the 1967–68 street gallery, open 1294.12 and compare the Trading Post corner on Duke and Granville in 1947 and 1977. The gold circle marks the subject area. The 52 scans include tentative locations, each with evidence and a search radius.
The Fairview Lawn preset centres the cemetery neighbourhood in both aerial surveys and links to the 1912 Titanic burial records.
<!-- /coolcode:guide -->

**[Open the live browser tool](https://coolcode.ca/halifaxtimelens/)** · [CoolCode catalogue](https://coolcode.ca/)

No installation or account is needed to use the tool. This repository contains its independent source, tests and GitHub Pages publishing workflow.

## What you can do

- Drag the reveal slider, pan and zoom synchronized maps, and swap the two sides.
- Jump to the waterfront, North End, Dartmouth, Northwest Arm or Bedford Basin.
- Choose the **29 September 2025 satellite image** or a modern **street map** on either side and share the exact comparison view.
- Open the [Halifax Municipal Archives photo index](https://www.halifax.ca/about-halifax/municipal-archives/exhibits/historical-aerial-photos) at the current map location to explore photographs from 1955–2001. Select a point in the index for archival details, or browse the [Flying to the Past album](https://archives.novascotia.ca/communityalbums/halifaxarchives/).

## Photographic guides and research notebook

Four guides centre the mosaics on the subject of a pair of historical photographs. Each links to the individual archive records, with their reference codes and published dates. The dates of the photographs can be approximate. The suggested map centres locate the neighbourhood, while the original oblique photographs each show a different angle.

| Guide | Earlier source | Later source |
| --- | --- | --- |
| [Cogswell and Scotia Square](https://coolcode.ca/halifaxtimelens/#story=cogswell) | [Downtown Halifax, 4 June 1961](https://archives.novascotia.ca/communityalbums/halifaxarchives/archives/?ID=437) | [Demolition for Scotia Square, circa 1962–1965](https://archives.novascotia.ca/communityalbums/halifaxarchives/archives/?ID=439) |
| [Dartmouth ferry landing](https://coolcode.ca/halifaxtimelens/#story=dartmouth) | [Portland Street, 1950s](https://archives.novascotia.ca/communityalbums/halifaxarchives/archives/?ID=465) | [Queen Street and City Hall, 1960s](https://archives.novascotia.ca/communityalbums/halifaxarchives/archives/?ID=467) |
| [Point Pleasant and the container terminal](https://coolcode.ca/halifaxtimelens/#story=terminal) | [Rail yards and piers, 1960s to 1967](https://archives.novascotia.ca/communityalbums/halifaxarchives/archives/?ID=440) | [Park and terminal, 1980s](https://archives.novascotia.ca/communityalbums/halifaxarchives/archives/?ID=445) |
| [Shannon Park and the MacKay Bridge](https://coolcode.ca/halifaxtimelens/#story=narrows) | [Bedford Institute, 9 September 1965](https://archives.novascotia.ca/communityalbums/halifaxarchives/archives/?ID=441) | [Shannon Park and bridge, 1970s](https://archives.novascotia.ca/communityalbums/halifaxarchives/archives/?ID=475) |

The year cards summarise the complete municipal index within the chosen radius and identify the closest record in each year. The year selector filters the list and optional map dots. Proximity measures the distance between indexed locations and the map centre. The photo may face a different direction or cover different ground. Each saved location exports with its municipal ID, archival reference, year, coordinates and catalogue URL when supplied. The GeoJSON also records the index source and retrieval date.

## From the shops to the old jetty

[The Cogswell files](https://coolcode.ca/halifaxtimelens/records/cogswell-scotia-square/#works) and the map guide use the same nine Halifax Municipal Archives file descriptions, 102-39-1-1291 through 1299. On 22 December 2026 each code, date and title was checked against its catalogue record. The physical descriptions add up to 88 photographs. Each record credits the staff of the Engineering and Works Department in brackets. Dates with no day or month stay partial. A file can contain multiple photographs and positions, so these files do not add points to the municipal map or change its nearby totals.

The links and short reading notes in `web/viewpoints.json` are manually curated. Recheck the retrieval code, credit and physical description on the individual record before editing. The [street gallery](https://coolcode.ca/halifaxtimelens/records/cogswell-scotia-square/photos/) presents 52 low-resolution catalogue scans with permission for this project. Each links back to its source. The photographs remain separate from any software licence. Review permission before 31 December 2041.

The 31 December 2026 review in `web/works.json` records each scan’s caption, checksum and subject evidence. The gallery shows the original perspective. The two maps draw the same estimated search area around each subject. Use the high or medium confidence filters for the 36 better-supported views. The other 16 are proposals for review, including six possible views of one fill site below Brunswick Street United Church. Repeated positions are intentional.

Compare [the pins](https://coolcode.ca/halifaxtimelens/records/cogswell-scotia-square/photos/#1291.8) with the ball in 1291.5. The equipment supports candlepin bowling. The precise venue remains tentative. For [the fill site](https://coolcode.ca/halifaxtimelens/records/cogswell-scotia-square/photos/#1294.8), council minutes document demolition near Proctor Street. The exact unloading lot remains uncertain. The gallery, map and exports share the research in `works.json`. A companion link must lead to a different frame at the same proposed site.

The offline build validates the reviewed images and produces a [CSV](https://coolcode.ca/halifaxtimelens/data/Halifax-Time-Lens-HMA-Coordinates.csv) and [GeoJSON](https://coolcode.ca/halifaxtimelens/data/Halifax-Time-Lens-HMA-Subjects.geojson). Sum the CSV’s “Photographs represented” column for 88. The 36 unseen photographs remain grouped by file with blank coordinates. GeoJSON contains 52 WGS 84 points in longitude, latitude order. They describe subjects, with no claim to exact camera positions or rectified footprints.

## Named viewpoints

The [viewpoint directory](https://coolcode.ca/halifaxtimelens/records/) follows the two ferry landings, Cogswell and Scotia Square, Point Pleasant and the container terminal, and Shannon Park and the MacKay Bridge. Each place has a permanent page with three matched north-up images, an exact map link for each pair of layers, and a connection to another stop. The [Dartmouth ferry landing](https://coolcode.ca/halifaxtimelens/records/dartmouth-ferry-landing/) connects the archive’s 1950s Portland Street and 1960s Queen Street photographs with a separately sourced postal history.

The offline build regenerates the nearby archive counts and closest dated records from the same published photo index used by the map. It also rebuilds the native sitemap. The municipal refresh is scheduled for Wednesdays at 09:38 UTC. Only the municipal index retrieval date changes at these checks. The survey imagery remains tied to its original source dates.

To add a sourced viewpoint, update `web/viewpoints.json` with its stable slug, centre, source citations, map width in projected EPSG:3857 metres, and next stop. Run `python3 scripts/capture_viewpoints.py` with Pillow installed to prepare the fixed 540 × 360 extracts. This requests both historical mosaics at identical bounds and crops the bundled georeferenced Sentinel image to match. The capture validates all returned images before replacing the saved files. Commit these small WebP previews under `web/data/viewpoints/`, then run the normal offline build.

## Imagery and coverage

[NRCan’s Halifax aerial-photograph mosaic](https://open.canada.ca/data/en/dataset/4e8e3c6a-c961-4def-bdc7-f24823462818) provides georeferenced historical imagery under the Open Government Licence – Canada. Original mosaic resolution is 1 m for 1947 and 0.5 m for 1977. Coverage is the published Halifax-area footprint, not all of HRM or Nova Scotia.

- Capabilities: `https://datacube.services.geo.ca/web/napl-halifax.xml`
- Map tiles: `https://datacube.services.geo.ca/ows/aerial`
- Layer: `halifax`; WMS 1.3.0; time: `1947-07-01T12:00:00Z` or `1977-07-01T12:00:00Z`.

The capabilities URL describes the service; it does not render images. The app uses the advertised GetMap endpoint. Historical images may have alignment differences and seams. A comparison is not a precise boundary or change measurement. The [Sentinel-2C Level-2A scene](https://earth-search.aws.element84.com/v1/collections/sentinel-2-l2a/items/S2C_20TMQ_20250929_0_L2A) supplies the true-colour satellite layer. Contains modified Copernicus Sentinel data 2025, distributed under the [Copernicus Sentinel data terms](https://dataspace.copernicus.eu/terms-and-conditions). Its observation time was 15:20 UTC on 29 September 2025. The 10 m source visual is clipped to the Halifax region, reprojected to Web Mercator and resampled to approximately 13 m on the ground. The compressed image loads from this site. The modern street map changes independently. If imagery fails, the app displays a notice and links to the official source.

OpenStreetMap contributors supply the street map. Leaflet's licence is included in `web/vendor/LICENSE`.

## Development

```sh
node --test tests/*.test.mjs
python3 -m unittest discover -s tests -v
python3 scripts/build.py
```

The build writes `dist/` and works at the project subpath `/halifaxtimelens/`. Do not commit `dist/` or add a `CNAME`; the account’s main Pages site supplies the coolcode.ca domain. Node is used for tests, not a frontend dependency bundle.

`web/` contains the application; `scripts/` contains the offline builder; `tests/` contains model/source/build checks and Chromium user-flow tests. Browser checks cover project paths, controls, sharing, exports or layer selection, error handling, and mobile overflow. GitHub Actions installs their test-only dependencies from `tests/browser-requirements.txt`.

## Publishing and maintenance

`.github/workflows/pages.yml` checks pull requests and main commits. Only a successful main build deploys. Repository Settings → Pages must use **GitHub Actions**. The browser-checks artifact contains desktop/mobile screenshots. A failed build leaves the previous deployment in place.

`.github/dependabot.yml` enables **GitHub Dependabot**, which proposes updates to workflow actions and configured dependencies as pull requests. A proposal does not update main until merged. Review the diff and checks for the current PR commit before merging. Netlify is not used by this project.

`tool.json` describes this tool in the CoolCode catalogue. Its reviewed record belongs in `jsdyer/jsdyer.github.io/data/tools.json`; run that repository’s `scripts/sync_readme.py` to keep the hub README and polished homepage aligned. Changing this repository alone does not change the homepage listing.

## Source availability

The static build is offline; historical imagery loads from NRCan when a visitor explores. A weekly Action refreshes the [municipal photo index](https://services2.arcgis.com/11XBiaBYA9Ep0yNJ/arcgis/rest/services/Historical_Aerial_Photographs_Index/FeatureServer/0). The bundled file records its retrieval date separately from the mosaic dates. All index locations are included, including entries without a catalogue link. Distance is measured to the indexed point, which may be an oblique view and does not describe a photo footprint. Photo reproductions remain at the archives. CI substitutes external tiles to test the UI deterministically. Real NRCan imagery was checked separately in the browser; CI cannot guarantee continuing upstream availability.

## Privacy

The app stores only the photo IDs you choose to save to the notebook. Remove a reference to delete it from the notebook. When local storage is unavailable, saved references last for the current page session. NRCan receives image requests for the map area; OpenStreetMap receives street-map tile requests. CoolCode counts page opens by tool ID. Map views, filters and saved photos stay out of that count. Sharing places the comparison view, guide and photo filters in the URL; it does not upload private files. External source links open the original provider.

### Visual review on pull requests

GitHub Actions captures the Halifax waterfront at 44.64860, −63.57190, zoom 15, with the 1947 aerial mosaic and September 2025 satellite scene split evenly at desktop (1280 px) and phone (390 px) viewport widths. Download the **browser-checks** artifact from a workflow run and open the two images in its `percy/` directory.

To compare revisions in [BrowserStack Percy](https://percy.io/), create a **Percy Web** project for this repository, connect the GitHub repository in Percy's integration settings, and copy its project token. In GitHub, open **Settings → Secrets and variables → Actions → New repository secret** and name it `PERCY_TOKEN`. Run **Browser tool · Check and publish → Run workflow** on `main` to create the baseline. Subsequent same-repository pull requests send the same two named images to Percy. Fork pull requests provide the downloadable GitHub artifact only. The optional Percy upload runs independently of Pages deployment.

The saved test image in `tests/fixtures/waterfront-1947.webp` is a grayscale WebP crop of the [NRCan National Air Photo Library Halifax mosaic](https://open.canada.ca/data/en/dataset/4e8e3c6a-c961-4def-bdc7-f24823462818), shared under the [Open Government Licence – Canada](https://open.canada.ca/en/open-government-licence-canada). The [WMS extract](https://datacube.services.geo.ca/ows/aerial?service=WMS&request=GetMap&version=1.3.0&layers=halifax&styles=&format=image/png&transparent=true&time=1947-07-01T12:00:00Z&width=1792&height=1280&crs=EPSG:3857&bbox=-7081126.300338728,5563392.666708268,-7072565.353170788,5569507.628971083) spans seven by five tiles at zoom 15. The visual check serves tiles from this extract and displays the same Sentinel-2 image included in the public site. Both snapshots work offline.

<!-- schedule-reliability -->
## Schedule reliability

GitHub Actions schedules refreshes through [refresh.yml](.github/workflows/refresh.yml). GitHub can disable public schedules after 60 days of inactivity. The weekly [schedule guard](.github/workflows/schedule-guard.yml) asks GitHub to keep the listed workflows and the guard itself enabled. It can restore workflows disabled for inactivity, respects manual disables and never collects data.

The [CoolCode VPS watchdog](https://github.com/jsdyer/jsdyer.github.io/tree/main/services/refresh-watchdog) checks the central registry every five minutes. With GitHub App access, it can request an overdue run through GitHub Actions after a grace period. A dispatch alone does not confirm publication. Compare the [run history](https://github.com/jsdyer/halifaxtimelens/actions) with the [published freshness data](https://coolcode.ca/halifaxtimelens/data/photos.json).
<!-- /schedule-reliability -->

## Ready-to-use searches

- [Cogswell Interchange Before and After in Aerial Photos](https://coolcode.ca/halifaxtimelens/cogswell.html). Look inland from the Halifax waterfront toward Duke Street. Compare the 1947 street grid with the 1977 interchange, then open the guide’s dated photographs to follow the demolition and development around Scotia Square.
- [Dartmouth Ferry Landing in Historical Aerial Photos](https://coolcode.ca/halifaxtimelens/dartmouth-ferry.html). Follow the Dartmouth ferry landing from the 1947 aerial photograph to the September 2025 satellite image. Drag the divider over the shoreline and open the guide’s archival records for views of the terminal.

## Comparing eight Halifax map scales

[Early maps](https://coolcode.ca/halifaxtimelens/#early-maps) compares a fixed ground distance on eight sheets from CO 700 at The National Archives, Kew. The entries were manually selected from the [Discovery API search](https://discovery.nationalarchives.gov.uk/API/search/v1/records?sps.searchQuery=%22Halifax%22%20%22Nova%20Scotia%22&sps.page=1&sps.resultsPageSize=10) on 22 December 2026 and checked against each record at /API/records/v1/details/{id}. The page credits The National Archives and links each description. Only dates, references, scales and original labels are used. There are no image copies, visitor API calls or scheduled requests.

Each data-feet value gives ground feet per paper inch. Divide ground centimetres by 12 times this value to obtain centimetres on paper. At any distance, the longest bar corresponds to 600 feet per inch. The later date of the Admiralty record covers correspondence. Keep the 1889 survey distinct from the 1906 file date and retain the uncertain date of the sailing directions.
