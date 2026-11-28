# Grand Theft Auto VI — 3D Vice Edition

A playable **Full 3D WebGL** Vice City / State of Leonida open-world game built with **Three.js + UnrealBloomPass** and procedural Web Audio — zero build step, lightweight vendored runtime, and ready for **GitHub Pages** out of the box.

## Features
- **Full 3D Vice City & Leonida Open World:** 6 districts (*Ocean Beach*, *Downtown Vice*, *Starfish Island*, *Little Leonida*, *Vice Port & Bay*, *Leonida Keys*), pastel Art Deco neon hotels, illuminated Downtown skyscrapers, arched neon causeway bridge, animated 3D turquoise ocean, swaying palm trees, and 3D stunt ramps.
- **Real-Time Neon Bloom, Dynamic Sky & Weather:** Smooth Day → Miami Sunset → Neon Night skybox shader + Tropical Rain & Thunderstorms (`V`) with lightning flashes and slick wet-road drifting.
- **3 Camera Views & Freeze-Frame Photo Mode:** Toggle **Chase / Hood / Cinematic** cameras (`C`), or freeze-frame mid-jump with `F9` to orbit freely, apply Vice filters, and export a PNG snapshot.
- **14 Drivable / Flyable 3D Vehicles:** 6-speed automatic transmission with RPM tachometer, suspension pitch/roll, turbo blow-off audio, soft radial neon underglow, **Flyable Vice Maverick Helicopters**, **Squalo Speedboats & Beach Jet Skis**, VCPD Interceptors, SWAT Enforcers, and Emergency Response Fire Trucks & Ambulances.
- **Dual Protagonists (Lucia & Jason) + Co-Op AI:** Switch live (`Tab`) or toggle Partner Co-Op AI (`G`) so your partner fights alongside you and rides shotgun as a drive-by gunner.
- **7-Weapon Combat Arsenal:** Fists, 9mm Pistol, Vice SMG, Combat Shotgun, **Heavy Sniper Rifle** (zoomed scope), **Remote C4 Sticky Bombs** (`Z` to detonate), and **Neon RPG**, plus dodge-roll (`Ctrl`) and **Vice Sense Slow-Mo Focus** (`CapsLock`).
- **Story Campaign, Bank Heist Board & Living World:** 5 story missions with Lucia & Jason dialogue, the **Vice Reserve Bank Heist Planning Board** (*Stealth Hacker* vs *Loud Armored Assault*), dynamic free-roam world events, robbable 24/7 stores, buyable daily-income properties, **Vice Auto Customs** 3D rotating garage, turn-by-turn **A* Road GPS**, **Vice Phone (`B`)**, `localStorage` Save/Load, **Full Mobile Multi-Touch Controls** (floating analog joystick, swipe-to-aim, adaptive driving pedals & mobile GPU optimization), and Gamepad support.

## Controls
| Key | Action |
| :--- | :--- |
| `W A S D` / Arrows | Move / Drive / Fly Helicopter |
| `Mouse` | Look / Aim (Right-Click zooms Sniper) |
| `F` or `E` | Enter / Exit / Hijack Vehicle or Buy Property |
| `Left Click` / `J` | Shoot / Plant Remote C4 |
| `Z` | Detonate All Planted C4 |
| `Hold X` / `Right Click` | Slow-Motion 7-Weapon Radial Wheel |
| `C` | Switch Camera (`CHASE` / `HOOD` / `CINEMATIC`) |
| `Space` | Handbrake Drift / Land Helicopter |
| `Shift` | Sprint / Nitro Boost / Heli Boost |
| `Ctrl` / `CapsLock` | Dodge Roll / Vice Sense Slow-Mo Focus |
| `Tab` / `G` | Switch **Lucia ↔ Jason** / Toggle Partner Co-Op AI |
| `1` – `7` / Scroll | Switch Weapons |
| `Q` / `H` | Cycle Radio Station / Horn (or Police Siren) |
| `B` / `M` | Vice Phone / Full A* Road GPS Map |
| `V` / `T` / `N` | Cycle Weather / Jump Time of Day / Mute Audio |
| `F9` / `Esc` | Photo Mode / Pause, Skills & Cheats Menu |

## Run Locally
```bash
node server.js
```
Then open `http://127.0.0.1:4173/`.

## Deploy on GitHub Pages
1. Push this folder to a GitHub repository (`node_modules/` is ignored; `vendor/three/` contains only the minimal Three.js modules needed).
2. In your repository **Settings → Pages**, set Source to **Deploy from a branch** (`main` / `/ (root)`).
3. Open your GitHub Pages URL and play directly in any modern desktop browser!
