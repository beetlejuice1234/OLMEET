# Interactive Activities Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement the "Smoking Area" visual effects and embed a "Pool Table" game modal based on player interaction.

**Architecture:** Use the `useZones` hook to detect interaction zones. When in an interaction zone, an overlay prompt ("Press E to interact") appears. For smoking, pressing E toggles a state in `Socket.io` which renders a smoke particle effect on the `VideoBox`. For the pool table, pressing E opens a full-screen or centered Modal with an `iframe` loading an online HTML5 pool game.

**Tech Stack:** React (Modals/Overlays), Socket.io (State sync), CSS (Particle effects).

---

### Task 1: Smoking Area Interaction

**Files:**
- Modify: `src/data/map.json` (Add smoking zone)
- Create: `src/components/SmokeEffect.tsx`
- Modify: `src/components/Player.tsx`
- Modify: `src/hooks/useSocket.ts`
- Modify: `server/index.js`
- Create: `src/components/InteractionPrompt.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: Define Interaction Zones**
Modify `map.json` to include `"id": "smoking-area", "type": "interaction"` and `"id": "pool-table", "type": "interaction"`.

- [ ] **Step 2: Sync Player State**
Modify `server/index.js` and `useSocket.ts` to handle a `stateChange` event (e.g., `{ isSmoking: boolean }`).

- [ ] **Step 3: Create InteractionPrompt component**
Render a simple UI overlay when the local player is in an interaction zone.

- [ ] **Step 4: Implement SmokeEffect component**
Create a lightweight CSS animation or animated GIF overlay attached to the top of the `VideoBox` when `isSmoking` is true.

- [ ] **Step 5: Commit**
```bash
git add .
git commit -m "feat: implement smoking area interaction and state sync"
```

---

### Task 2: Pool Table Integration

**Files:**
- Create: `src/components/PoolGameModal.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: Create PoolGameModal**
Create a React modal that embeds an `iframe` pointing to an existing HTML5 pool game (e.g., `https://miniclip.com/games/8-ball-pool/` or a simple open-source one like `https://html5games.com/Game/8-Ball-Pool/`).

- [ ] **Step 2: Wire up interaction**
In `App.tsx` or `World.tsx`, listen for the 'E' keypress when the local player is in the "pool-table" zone to toggle the modal.

- [ ] **Step 3: Commit**
```bash
git add .
git commit -m "feat: integrate pool table game modal"
```
