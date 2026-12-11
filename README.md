# Aditya Dhiman portfolio

Run npm ci after extracting a fresh copy, then npm run dev. Open the local URL printed by Vite. Run npm run build for a static dist folder suitable for a domain root. Use npm run preview to serve that build.

Edit public/portfolio.js for content, links and GSAP motion. Edit public/portfolio.css for layout. The React entry in src/main.jsx loads the packaged ThreeUI component. The files under src/shaders are registered source references. The application imports the compiled package so its other internal modules resolve.

vendor/kage.html is the original ThreeUI 1.2.0 document. Keep its LF line endings. prepare.mjs verifies its digest and generates public/landing-pages/kage.html before development and builds. The generated page retains the local temple scene and applies the portfolio layer. Changes to that generated file will be overwritten.

The project uses the local design-taste-frontend skill in .agents. Third-party notices and licenses are included. The project images are thematic ThreeUI illustrations. Project links open the live applications.

For browser checks install Chromium with npx playwright-core install chromium --only-shell, start npm run preview -- --port 4187, then run node check.mjs . from the project directory.

## Visitor weather

Serve over HTTPS or localhost for browser geolocation. The page requests permission on entry. The weather label above the headline opens city search and a device-time-only option. With permission, coordinates rounded to two decimals are sent to Open-Meteo. City search uses its geocoding service. The site keeps the selection in memory for this visit only.

The current weather code, temperature and is_day value refresh every 15 minutes while visible. Device mode rechecks position. Rain and water ripples require a rainy code and positive rain or shower volume. Without weather data the scene stays dry and the device clock selects daytime between 06:00 and 18:00. The weather is a local model estimate. Visitors can suppress precipitation for the current visit. Snow cover is an artistic effect triggered by current snowfall.

Edit public/weather.js and public/weather.css. The original ThreeUI source stays unchanged. Run node weather-check.mjs . and node weather-fallback-check.mjs . against the preview server to exercise simulated forecasts, city selection, denied permission and network errors. Weather data and city lookup are provided by Open-Meteo (https://open-meteo.com/).

## Daylight scrolling

The daytime hero shadow extends past the fold and fades as the chapter links scroll away. The distant tree texture tiles horizontally only in daylight. Night mode keeps the original texture wrapping and section styles.

With the production preview on port 4187, run node transition-check.mjs . to capture three scroll positions at desktop and phone widths using simulated daytime weather.

## Native rendering

The scene renders at the display pixel ratio, including on touchscreens. The native-resolution.mjs build step removes ThreeUI’s adaptive resolution scaling. Browser zoom and monitor changes update the main scene, post-processing buffer, live previews and weather layer. The scene uses the highest shared multisample count for its color and depth formats, the device’s maximum anisotropic filtering and a 4096-pixel shadow map where supported.

Native rendering increases GPU load and memory use, particularly on high-density phones. Frame rate may fall under load while the resolution stays fixed. Browser and GPU limits still apply.

With the preview on port 4187, run node resolution-check.mjs to verify the drawing buffer and composite dimensions on a simulated 3× phone and 2× desktop, after scrolling, and after a display density change. The test uses Chromium software WebGL and writes full-size PNGs into screenshots/.
