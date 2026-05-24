import { useEffect, useState } from 'react';

export const useMovement = () => {
  const [position, setPosition] = useState({ x: 0, y: 0, z: 0 });
  const speed = 0.2;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      setPosition((prev) => {
        const next = { ...prev };
        if (e.key === 'w' || e.key === 'ArrowUp') {
          next.x -= speed;
          next.z -= speed;
        }
        if (e.key === 's' || e.key === 'ArrowDown') {
          next.x += speed;
          next.z += speed;
        }
        if (e.key === 'a' || e.key === 'ArrowLeft') {
          next.x -= speed;
          next.z += speed;
        }
        if (e.key === 'd' || e.key === 'ArrowRight') {
          next.x += speed;
          next.z -= speed;
        }
        return next;
      });
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return position;
};
