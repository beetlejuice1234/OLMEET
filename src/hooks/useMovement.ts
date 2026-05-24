import { useEffect, useState } from 'react';
import mapData from '../data/map.json';

export const useMovement = () => {
  const [position, setPosition] = useState({ x: 2, y: 0, z: 2 });
  const speed = 0.2;
  const playerRadius = 0.3;

  const checkCollision = (x: number, z: number) => {
    // Map boundaries
    if (x < 0 || x > mapData.width || z < 0 || z > mapData.height) {
      return true;
    }

    // Wall collisions
    for (const wall of mapData.walls) {
      if (
        x + playerRadius > wall.x &&
        x - playerRadius < wall.x + wall.w &&
        z + playerRadius > wall.z &&
        z - playerRadius < wall.z + wall.h
      ) {
        return true;
      }
    }

    return false;
  };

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

        if (checkCollision(next.x, next.z)) {
          return prev;
        }
        return next;
      });
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return position;
};
