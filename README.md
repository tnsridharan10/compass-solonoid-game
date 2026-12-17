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
- Chart 03 links six alternating high- and zero-friction zones into a pin-lock route. For each pin, match the required friction mode, align its bearing, and pulse on the rhythm to open its gate. Press **F** or use the HUD switch to change modes; toggles have a cooldown and smooth transition. Sliding wrecks and sleds clear the channel only in their matching mode, while rocks and blocked gates demand careful routing. Checkpoints after pins 2 and 4 preserve pin progress after collisions, at a cost of 8 seconds and 100 points. Complete all six pins and reach harbor for speed/accuracy bonuses and the Chart 04 unlock; results include time, accuracy, score, combo, and pulse grades.
- Chart 04 introduces a declination storm. The compass periodically changes magnetic declination, with warning flashes, lightning, clouds, rain, and crosswind. Read the storm panel and compensate for the displayed declination when setting each storm pin. Green safe zones reduce wind and stabilize the approach. Reach all seven storm pins, then harbor to unlock Chart 05.
- Chart 04 hazard cycles warn before moving barriers, drifting debris, storm wreckage, and magnetic interference zones appear. Hazards are active briefly, then clear; storm pins and declination lock points can become temporarily inaccessible during the cycle or while a declination shift settles. Collisions roll the vessel back, remove 4 seconds and 12% coil energy, reduce the pulse score, and trigger a short recharge penalty. Use the marked barrier gaps and magnetic calm zones to avoid impact.
- Chart 04 is the complete storm run: secure seven pin stations, switch between high/zero friction with **F**, and use **SHIFT** dash with coil energy and cooldown. Each station opens a seven-second rapid activation window. Moderate, severe, and extreme intensity phases grow stronger over the run. Checkpoints after pins 3 and 5 preserve progress; storm collisions at an established checkpoint cost 6 seconds and 100 score. A completed run adds time and accuracy bonuses and unlocks Chart 05.
- Chart 05, **The Meridian Engine**, is the final three-stage magnetic lockdown. Stage 1: cross four connected ocean regions and secure all eight outer pins in sequence, matching each friction mode and corrected bearing while pulsing during its activation window. Stage 2: survive a 24-second storm countdown as friction switches every six seconds; the HUD warns each required mode, and mismatches drain coil energy. Stage 3: reach the marked ring around the central control structure and complete three rhythmic solenoid pulses at the displayed bearings within a 40-second countdown. Declination shifts, magnetic interference, moving hazards, and crosswinds continue throughout. Storm intensity accelerates the rhythm and tightens its clearly marked window. Dash with **SHIFT**, switch friction with **F**, use lee zones, and recover at checkpoints after outer pins 3 and 6. Completing all three stages triggers the final victory sequence and results.
- On touch screens, use the on-screen helm controls and the needle adjustment buttons. **Escape** pauses the voyage; the pause screen offers resume, restart-chart, and return-to-chart-room actions. Failed charts can be retried, and completed charts can be replayed from Chart Select.
- Magnetic buoys pull your vessel off course. Difficulty, sound, reduced-motion preference, unlocked/completed charts, and per-chart high scores are saved locally. Chart Select marks locked, open, and completed charts and shows each saved best score.
