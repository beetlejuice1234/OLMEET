import React, { useEffect, useRef, useState } from 'react';
import { Zone } from '../hooks/useZones';

interface VideoBoxProps {
  stream: MediaStream | null;
  localZone?: Zone;
  remoteZone?: Zone;
  isLocal?: boolean;
  isSmoking?: boolean;
}

export const VideoBox: React.FC<VideoBoxProps> = ({ stream, localZone, remoteZone, isLocal, isSmoking }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isVisible, setIsVisible] = useState(true);
  const [isBlurred, setIsBlurred] = useState(false);

  useEffect(() => {
    if (videoRef.current && stream && videoRef.current.srcObject !== stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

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
    <div className={`relative w-24 h-24 rounded-full overflow-hidden shadow-2xl border-4 ${isLocal ? 'border-green-500' : 'border-blue-500'} ${isBlurred ? 'opacity-60 blur-[6px]' : ''}`}>
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="w-full h-full object-cover"
      />
      
      {/* Smoke Effect */}
      {isSmoking && (
        <div className="smoke-container block">
          <div className="smoke-particle s1" />
          <div className="smoke-particle s2" />
          <div className="smoke-particle s3" />
        </div>
      )}
    </div>
  );
};
