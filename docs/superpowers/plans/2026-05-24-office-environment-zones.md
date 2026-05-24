# Office Environment & Zones Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Design the office layout with rooms and zones, implement collision detection, and add boundary-based visual/audio effects.

**Architecture:** A `map.json` file will define the office layout (tiles, walls, zones). A `Map` component will render the environment. `PlayerController` will check for collisions before moving. A `ZoneManager` will track the local player's current zone and apply effects (CSS blur, audio muting) to remote players accordingly.

**Tech Stack:** Three.js, React, CSS Filters.

---

### Task 1: Map Rendering & Collision Detection

**Files:**
- Create: `src/data/map.json`
- Create: `src/components/Map.tsx`
- Modify: `src/hooks/useMovement.ts`

- [ ] **Step 1: Define map layout**
Create: `src/data/map.json`
```json
{
  "width": 20,
  "height": 20,
  "tiles": [...],
  "walls": [
    {"x": 5, "z": 0, "w": 1, "h": 10},
    ...
  ],
  "zones": [
    {"id": "lounge", "type": "public", "x": 0, "z": 0, "w": 10, "h": 10},
    {"id": "meeting-room-1", "type": "glass", "x": 11, "z": 0, "w": 5, "h": 5},
    {"id": "private-office-1", "type": "private", "x": 11, "z": 6, "w": 5, "h": 5}
  ]
}
```

- [ ] **Step 2: Implement Map component**
Create: `src/components/Map.tsx`
Render walls and floors based on `map.json`.

- [ ] **Step 3: Implement Collision Detection**
Modify: `src/hooks/useMovement.ts` to accept collision data and prevent walking through walls.

- [ ] **Step 4: Commit**
```bash
git add .
git commit -m "feat: implement map rendering and collision detection"
```

---

### Task 2: Zone Logic (Visual & Audio Isolation)

**Files:**
- Create: `src/hooks/useZones.ts`
- Modify: `src/components/Player.tsx`
- Modify: `src/components/VideoBox.tsx`

- [ ] **Step 1: Create useZones hook**
Track which zone the local player is in.

- [ ] **Step 2: Implement Visual Isolation (Glass Walls)**
Modify `VideoBox.tsx` to apply `blur` filter if the local player is outside a "glass" zone and the remote player is inside.

- [ ] **Step 3: Implement Audio Isolation (Private Rooms)**
Modify `Player.tsx` to mute/muffle audio based on zone boundaries.

- [ ] **Step 4: Commit**
```bash
git add .
git commit -m "feat: implement zone-based visual and audio isolation"
```
