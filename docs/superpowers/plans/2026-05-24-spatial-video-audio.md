# Spatial Video & Audio Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement peer-to-peer video/audio streaming and render the "Premium Video Box" with spatial audio.

**Architecture:** Use PeerJS for WebRTC signaling, leveraging existing Socket.io IDs. Each player will capture their local media stream. Remote players will be rendered as `CSS3DObject`s containing `<video>` elements. Spatial audio will be handled via the Web Audio API `PannerNode`.

**Tech Stack:** PeerJS, Web Audio API, Three.js CSS3DRenderer.

---

### Task 1: Local Media Capture & PeerJS Setup

**Files:**
- Create: `src/hooks/useMediaStream.ts`
- Create: `src/hooks/usePeer.ts`
- Modify: `src/hooks/useSocket.ts`

- [ ] **Step 1: Create useMediaStream hook**
Create: `src/hooks/useMediaStream.ts`
```typescript
import { useEffect, useState } from 'react';

export const useMediaStream = () => {
  const [stream, setStream] = useState<MediaStream | null>(null);

  useEffect(() => {
    navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      .then((s) => setStream(s))
      .catch((err) => console.error('Error accessing media devices:', err));
  }, []);

  return stream;
};
```

- [ ] **Step 2: Create usePeer hook**
Create: `src/hooks/usePeer.ts`
```typescript
import { useEffect, useRef, useState } from 'react';
import Peer from 'peerjs';

export const usePeer = (id: string, stream: MediaStream | null) => {
  const peerRef = useRef<Peer | null>(null);
  const [remoteStreams, setRemoteStreams] = useState<Record<string, MediaStream>>({});

  useEffect(() => {
    if (!id || !stream) return;

    const peer = new Peer(id);
    peerRef.current = peer;

    peer.on('call', (call) => {
      call.answer(stream);
      call.on('stream', (remoteStream) => {
        setRemoteStreams((prev) => ({ ...prev, [call.peer]: remoteStream }));
      });
    });

    return () => {
      peer.destroy();
    };
  }, [id, stream]);

  const callPeer = (peerId: string) => {
    if (!peerRef.current || !stream) return;
    const call = peerRef.current.call(peerId, stream);
    call.on('stream', (remoteStream) => {
      setRemoteStreams((prev) => ({ ...prev, [peerId]: remoteStream }));
    });
  };

  return { remoteStreams, callPeer };
};
```

- [ ] **Step 3: Modify useSocket to handle Peer IDs**
Modify: `src/hooks/useSocket.ts`
Add logic to trigger `callPeer` when a new player joins.

- [ ] **Step 4: Commit**
```bash
git add .
git commit -m "feat: setup peerjs and media stream capture"
```

---

### Task 2: Premium Video Box (CSS3D)

**Files:**
- Create: `src/components/VideoBox.tsx`
- Modify: `src/components/Player.tsx`
- Modify: `src/hooks/useThree.ts`

- [ ] **Step 1: Create VideoBox component**
Create: `src/components/VideoBox.tsx`
This will use `CSS3DObject` to render a `<video>` element.

- [ ] **Step 2: Update Player to use VideoBox**
Modify: `src/components/Player.tsx`
Instead of a simple Mesh, use the `VideoBox` for the avatar.

- [ ] **Step 3: Implement Spatial Audio**
Add Web Audio API `PannerNode` logic to `Player.tsx` for remote players.

- [ ] **Step 4: Commit**
```bash
git add .
git commit -m "feat: implement premium video box and spatial audio"
```
