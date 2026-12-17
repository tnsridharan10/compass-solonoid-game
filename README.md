# Azimuth: Magnetic Lockdown

A responsive 2D nautical navigation game built with HTML, CSS, JavaScript, and HTML5 Canvas. No build step or dependencies are required.

## Run

Open `index.html` in a modern browser, or serve this folder with any static file server. For example:

```powershell
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Play

- Choose **Begin Voyage** or select a chart from **Chart Select**.
- Steer with **WASD** or the arrow keys; rotate the azimuth needle with **Q/E**.
- Fire a magnetic pulse with **Space** (or the HUD button). Pulses use coil energy and recharge over time; **Escape** pauses the voyage.
- On touch screens, use the on-screen helm controls and the needle adjustment buttons.
- Avoid rocks, islands, shorelines, and chart edges, and reach the harbor before the tide runs out.
- Magnetic buoys pull your vessel off course. Settings for difficulty, sound, and reduced motion are saved locally.
