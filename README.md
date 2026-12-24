# G0039: Phase Platform
 
A complete 2D HTML5 Canvas platformer where switching between **Solid** and **Ghost** dimensions is the core mechanic.

## Dimension Mechanics

- **SOLID STATE (Blue / Cyan):**
  - Stand on **Solid** (blue) and **Neutral** (slate) platforms. 
  - Blocked by **Solid** (blue) energy barriers. 
  - Pass safely through **Ghost** (purple) barriers and platforms. 
- **GHOST STATE (Purple / Magenta):**
  - Stand on **Ghost** (purple) and **Neutral** (slate) platforms.
  - Pass safely through **Solid** (blue) barriers and platforms.
  - Blocked by **Ghost** (purple) energy barriers.
- **Trap Prevention:** Switching dimensions is automatically blocked if the target phase would trap you inside a solid obstacle.

## Controls

### Desktop
- `A` / `Left Arrow` – Move Left
- `D` / `Right Arrow` – Move Right
- `Space` (or `W` / `Up Arrow`) – Jump
- `E` – Switch Solid / Ghost Phase
- `R` – Restart Current Level
- `ESC` – Pause / Resume

### Mobile / Touch
- On-screen **Left / Right**, **Phase Switch**, and **Jump** buttons.

## Levels

1. **Level 1 – Phase Training:** Introduces movement, jumping, Solid/Ghost platforms, Solid barriers, energy crystals, and the exit portal.
2. **Level 2 – Phase Challenge:** Features horizontal/vertical moving platforms, dual Solid and Ghost barriers, spikes, patrolling laser drones, checkpoints, and a 120-second countdown.

## Project Structure

```
phase-platform/
├── index.html
├── style.css
├── game.js
├── assets/
│   ├── images/
│   │   ├── favicon.svg
│   │   └── logo.svg
│   └── audio/
│       ├── crystal.wav
│       ├── death.wav
│       ├── jump.wav
│       ├── level_complete.wav
│       └── phase_switch.wav
└── README.md
```

## Running the Game

Open `index.html` directly in any modern desktop or mobile browser, or serve the `phase-platform/` folder via any static HTTP server.
