# Azimuth: Magnetic Lockdown

A responsive 2D nautical navigation game built with HTML, CSS, JavaScript, and HTML5 Canvas. No build step or dependencies are required.

## Run

Open `index.html` in a modern browser, or serve this folder with any static file server. For example:

```powershell
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Play

- Start **Chart 01: Three-Pin Tutorial** from **Begin Voyage** or **Chart Select**.
- Rotate the azimuth needle with **Q/E** or the HUD −/+ buttons. Match the active pin's bearing within 8°.
- Fire with **Space** or the HUD button when the beat bar reaches its gold window. Correctly lock all three pins in order before the two-minute timer expires.
- Earn points for accurate, rhythmic pulses. Misses cost points and coil energy; energy and the pulse cooldown recharge over time.
- Completing Chart 01 unlocks Chart 02. Chart 02 expands the map to five distinct magnetic bearings; secure nodes in order to draw a live connection path and unlock the next chart. Progress is saved locally. Later open-water charts use **WASD** or the arrow keys to steer.
- On touch screens, use the on-screen helm controls and the needle adjustment buttons. **Escape** pauses the voyage.
- Magnetic buoys pull your vessel off course. Settings for difficulty, sound, and reduced motion are saved locally.
