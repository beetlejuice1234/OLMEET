import React, { useEffect, useRef, useState } from 'react';
import { Html } from '@react-three/drei';
import { useZones, Zone } from '../hooks/useZones';

interface VideoBoxProps {
  stream: MediaStream | null;
  position: { x: number, y: number, z: number };
  localZone?: Zone;
  isLocal?: boolean;
  isSmoking?: boolean;
}

export const VideoBox: React.FC<VideoBoxProps> = ({ stream, position, localZone, isLocal, isSmoking }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const remoteZone = useZones(position);
  const [isVisible, setIsVisible] = useState(true);
  const [isBlurred, setIsBlurred] = useState(false);

  useEffect(() => {
    if (videoRef.current && stream && videoRef.current.srcObject !== stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  // Handle Zone-based Visual Isolation
  useEffect(() => {
    const inSameZone = localZone?.id === remoteZone?.id;
    const eitherInPrivate = localZone?.type === 'private' || remoteZone?.type === 'private';
    const eitherInGlass = localZone?.type === 'glass' || remoteZone?.type === 'glass';

    if (isLocal || inSameZone) {
      setIsVisible(true);
      setIsBlurred(false);
    } else if (eitherInPrivate) {
      setIsVisible(false);
    } else if (eitherInGlass) {
      setIsVisible(true);
      setIsBlurred(true);
    } else {
      setIsVisible(true);
      setIsBlurred(false);
    }
  }, [localZone, remoteZone, isLocal]);

  if (!isVisible) return null;

  return (
    <group position={[position.x, position.y + 2, position.z]} rotation={[-Math.PI / 6, Math.PI / 4, 0]}>
      <Html transform scale={0.01} zIndexRange={[100, 0]} occlude="blending">
        <div 
          style={{
            width: '320px',
            height: '240px',
            background: '#1a1a1a',
            borderRadius: '16px',
            padding: '8px',
            boxSizing: 'border-box',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            boxShadow: '0 20px 50px rgba(0,0,0,0.8)',
            border: '1px solid rgba(255,255,255,0.1)',
            opacity: isBlurred ? 0.8 : 1,
            transition: 'all 0.3s ease',
          }}
        >
          {/* Thickness Layers */}
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} style={{
              position: 'absolute',
              top: 0, left: 0, right: 0, bottom: 0,
              borderRadius: '16px',
              border: '1px solid rgba(255,255,255,0.05)',
              transform: `translateZ(${-i}px)`,
              background: 'rgba(0,0,0,0.2)',
              pointerEvents: 'none'
            }} />
          ))}

          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted // Audio is spatialized via Player.tsx
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              borderRadius: '12px',
              boxShadow: 'inset 0 0 20px rgba(0,0,0,0.5)',
              filter: isBlurred ? 'blur(10px)' : 'none',
              transition: 'filter 0.3s ease',
            }}
          />

          {/* Glow */}
          <div style={{
            position: 'absolute',
            top: '-4px', left: '-4px', right: '-4px', bottom: '-4px',
            borderRadius: '20px',
            background: 'linear-gradient(45deg, #00f2fe 0%, #4facfe 100%)',
            zIndex: -1,
            opacity: 0.4,
            filter: 'blur(12px)',
          }} />

          {/* Smoke Effect */}
          <div className="smoke-container" style={{ display: isSmoking ? 'block' : 'none' }}>
            <div className="smoke-particle s1" />
            <div className="smoke-particle s2" />
            <div className="smoke-particle s3" />
          </div>
        </div>
      </Html>
    </group>
  );
};
