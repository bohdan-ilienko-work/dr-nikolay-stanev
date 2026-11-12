# Clinic map and directions

The static SVG shows real streets and buildings around Dentiko at 2 Han Kubrat Street, Varna. It was rendered from OpenStreetMap geographic data and includes a marker at the verified building address.

## Component and data

The server component `ClinicMap({ locale, className? })` is exported by `src/components/clinic-map.tsx` and styled in `src/components/clinic-map.css`. It renders without client JavaScript. `CLINIC_DIRECTIONS_URL` uses the shared `clinic.directionsUrl.value`.

The `picture` element selects local Cyrillic labels for BG/RU and published English names for EN/FR. Where English names are unavailable, the original street name is retained. A closer crop keeps the map readable on narrow screens. Both themes use the original map colours.

Files in `public/images/maps`:

- `dentiko-neighbourhood-bg.svg` and `dentiko-neighbourhood-latin.svg` contain the 1000×680 view at roughly 102 KB each.
- `dentiko-neighbourhood-bg-mobile.svg` and `dentiko-neighbourhood-latin-mobile.svg` contain the closer 610×530 view from the same geographic data.
- `dentiko-neighbourhood.geojson` contains the geometry, source OSM way IDs and cartographic tags.
- `map-provenance.json` records data sources, boundaries, coordinates, address point type and crops.
- `LICENSE.txt` records data provenance and licensing.

The map, labels and marker are served locally. The page does not load third-party tiles, frames, SDKs or map fonts, set map cookies or request geolocation. Visitors can choose to open the OpenStreetMap attribution or the Google Maps directions. The map's alternative text and caption are available in all four locales.

## Address verification

Dentiko's [official contact page](https://dentiko.bg/%D0%BA%D0%BE%D0%BD%D1%82%D0%B0%D0%BA%D1%82%D0%B8/) lists 2 Han Kubrat Street in Troshevo, Varna. Its [embedded address map](https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2907.485437720845!2d27.88603031502755!3d43.22028088833521!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x40a454868e9adaab%3A0x5a698430db06e7fc!2sul.%20%22Han%20Kubrat%22%202%2C%209009%20g.k.%20Troshevo%2C%20Varna!5e0!3m2!1sen!2sbg!4v1647465697162!5m2!1sen!2sbg) was consulted during verification and is not embedded in this project.

The map's address entity `0x40a454868e9adaab:0x5a698430db06e7fc` is labelled `ul. "Han Kubrat" 2, 9009 Varna` and carries these identifiers:

- Latitude `43.2202458`, longitude `27.8882252`
- Address Place ID `ChIJq9qajoZUpEAR_OcG2zCEaVo`
- Entity type `Building`

The marker uses the building coordinates. The viewport centre and the short link to the doctor's profile are separate from this address record. Entrance location, accessibility, office, parking and the clinic's business listing still require verification. The `approvedForPublic` flag records the owner's publication approval separately.

## Geography and licence

The [OSM dataset](https://api.openstreetmap.org/api/0.6/map?bbox=27.882,43.2175,27.891,43.2240) covers 27.882–27.891 E and 43.2175–43.2240 N. It was retrieved on 12 November 2026 and contained 3,607 nodes and 674 ways. The map uses existing streets, buildings and background features from that extract. Updating the static map requires a new extract.

Data © OpenStreetMap contributors. The derived GeoJSON retains the [ODbL 1.0 licence](https://opendatacommons.org/licenses/odbl/1-0/) and [OpenStreetMap attribution](https://www.openstreetmap.org/copyright). The SVG is a cartographic rendering of these data. The tile service's [usage policy](https://operations.osmfoundation.org/policies/tiles/) restricts downloading standard raster tiles for offline distribution, so the map is rendered locally from open geographic data. Retain the attribution when regenerating the extract and SVGs.

## Directions from the visitor's location

The link follows the [Google Maps directions URL documentation](https://developers.google.com/maps/documentation/urls/get-started#directions).

```text
https://www.google.com/maps/dir/?api=1&destination=43.2202458%2C27.8882252&destination_place_id=ChIJq9qajoZUpEAR_OcG2zCEaVo
```

With `origin` omitted, Google Maps can use the device location or ask the visitor for a starting point. Travel mode is selected there. The link uses no Google API key or connected account and simply opens directions.

## Verification

The desktop and mobile SVGs were rendered and visually checked in Chromium. The address marker, Han Kubrat Street, nearby streets and Mall Varna matched the geographic extract. Image dimensions and the absence of external links and fonts inside the SVGs were checked. The integrated contact layout and page network requests are covered by the main QA procedure.
