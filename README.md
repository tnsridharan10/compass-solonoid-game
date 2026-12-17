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
- Fire with **Space** or the HUD button in the rhythm window on any chart. The narrow center is **Perfect**; the wider surrounding band is **Good**. Off-beat or wrong-bearing pulses are **Misses**, reset your combo, and cost points. A fired miss also uses some coil energy and triggers a short lockout.
- Earn points for accurate pulses; consecutive Perfect/Good hits increase the score multiplier. The HUD shows your score, active combo/multiplier, and average timing accuracy. Energy and pulse cooldown recharge over time.
- Completing Chart 01 unlocks Chart 02. Chart 02 combines five linked magnetic nodes with boat navigation: steer with **WASD** or the arrow keys, reach each node's chart marker, align its bearing, and pulse in sequence. Avoid drifting wreckage, rocks, and buoy barriers; collisions slow the boat, drain coil energy, and cost time. Cross barriers through their marked gates, use the alternative chart routes, and account for the directional current arrows. Finish quickly and accurately for speed and accuracy bonuses; the results reveal Chart 03. Chart 02 stays in the same single-screen chart view. Progress is saved locally.
- Chart 03 adds water physics: high-friction patches slow the vessel, while zero-friction patches preserve momentum. Press **F** or the HUD switch to change the active friction mode; changes have a cooldown and a short transition. Reach each magnetic switch in its marked mode, align the displayed bearing, and pulse on the beat to open that mode's route gate. Progress through the high-friction gate first, then switch to zero friction for the drift gate.
- On touch screens, use the on-screen helm controls and the needle adjustment buttons. **Escape** pauses the voyage.
- Magnetic buoys pull your vessel off course. Settings for difficulty, sound, and reduced motion are saved locally.
