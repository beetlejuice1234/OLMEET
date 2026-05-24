# Design Document: OLMEET - Isometric Spatial Video Chat

## 1. Overview
OLMEET is a web-based "Virtual Office" hangout platform. Players navigate an isometric 3D office space as "Premium Video Boxes" (floating video feeds). The platform emphasizes spatial immersion through proximity-based audio, visual isolation for rooms (glass/private), and interactive social activities like a smoking area and a multiplayer pool table.

## 2. Tech Stack
- **Frontend:** React (Vite) + TypeScript.
- **3D Engine:** Three.js (OrthographicCamera).
- **Rendering:** `CSS3DRenderer` for high-fidelity HTML5 Video feeds as 3D objects.
- **Real-time Sync:** Socket.io for position, rotation, and state synchronization.
- **Video/Audio Streaming:** WebRTC (PeerJS or Simple-Peer) for P2P streams.
- **Spatial Audio:** Web Audio API with `PannerNode` for distance-based volume attenuation.
- **Styling:** Vanilla CSS / Tailwind CSS for UI overlays.

## 3. Core Mechanics

### 3.1. Movement & Controls
- **Input:** `WASD` or Arrow Keys for movement.
- **Physics:** 
  - Isometric movement (input mapping to 45-degree axis).
  - **Tilt Physics:** Video boxes tilt slightly in the direction of movement.
  - **Collision:** Simple AABB or tile-based collision for walls and furniture.
- **Sync:** Client-side prediction with linear interpolation (Lerp) for remote players to ensure smooth movement.

### 3.2. Spatial Audio (Proximity Chat)
- **Attenuation:** Audio volume increases/decreases gradually based on the distance between players.
- **Max Range:** Audio drops to 0 beyond a configurable radius (e.g., 15 tiles).
- **Attenuation Curve:** Linear or Exponential (configurable via Web Audio API `DistanceModel`).

### 3.3. Room & Zone Logic
- **Public Zones (Hallway/Cafe):** Full proximity audio.
- **Glass Zones (Conference Rooms):**
  - **Visual:** Video feeds are visible through "glass" walls, but may have a CSS blur filter applied when the observer is outside.
  - **Audio:** Muted or heavily muffled until the player enters the room.
- **Private Zones (Individual Offices):**
  - **Visibility:** Players inside are invisible to those outside (and vice versa).
  - **Audio:** Completely isolated.

### 3.4. Private Sessions (Office Instances)
- **Room Creation:** Users can "Create Office" which generates a unique 6-digit Room Code.
- **Joining:** Users enter a Room Code on the landing page to join a specific instance.
- **Isolation:** Socket.io and WebRTC signaling are scoped to the Room Code, ensuring only players in the same session can see/hear each other.

## 4. Visual Identity & Assets
- **Style:** Isometric 2.5D view.
- **Office Design:**
  - **Floor/Walls:** Generated via Three.js primitives (BoxGeometry/PlaneGeometry) with minimalist materials or free tile textures.
  - **Furniture:** Use free low-poly GLTF assets (Kenney.nl or similar) or simple geometric shapes for desks, chairs, and pool tables.
- **Player Avatar:** 
  - A "Premium Video Box": A floating 3D panel displaying the user's camera feed.
  - Effects: Soft drop-shadow on the floor, slight "hologram" glow, and 3D thickness.
  - Name labels floating above the box.

## 5. Interactive Activities

### 5.1. Smoking Area
- **Interaction:** `Interact [E]` prompt when standing in the designated zone.
- **Visuals:** 
  - A cigarette sprite attaches to the video box frame.
  - CSS/Canvas particle effect for drifting smoke trails.
- **State:** Syncs "Smoking" state to all clients via Socket.io.

### 5.2. Pool Table
- **Interaction:** Triggered by standing near the table.
- **Game:** Embeds an open-source HTML5 Pool game in a React modal.
- **Multiplayer:** Game state (ball positions, turn management) synchronized via Socket.io between players at the table.

## 6. Component Architecture
- `World`: Main Three.js scene container.
- `Map`: Handles tile rendering, collision data, and zone boundaries.
- `PlayerController`: Manages local user input and camera follow.
- `RemotePlayer`: Renders other users' `VideoFeed` and handles their spatial audio stream.
- `OverlayUI`: Landing page, settings, mute/toggle controls, and minimap.
- `ZoneManager`: Dynamically adjusts audio/video filters based on player position.

## 7. Success Criteria
- Smooth 60fps movement and rendering.
- Latency-free (sub-200ms) position syncing.
- Reliable P2P video/audio streams for up to 20 concurrent users.
- Intuitive spatial audio that matches visual depth.
