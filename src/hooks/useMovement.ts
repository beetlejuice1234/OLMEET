import { useEffect, useState, useRef } from 'react';
import mapData from '../data/map.json';

export const useMovement = (unlockedDoors: string[]) => {
  const [position, setPosition] = useState({ x: 0, y: 0, z: 18 }); // Start near entrance
  const positionRef = useRef({ x: 0, y: 0, z: 18 });
  const keys = useRef<{ [key: string]: boolean }>({});
  const speed = 0.15;
  const playerRadius = 0.4;

  const checkCollision = (x: number, z: number) => {
    // Map boundaries (allow negative coords based on new map)
    if (x < -20 || x > 40 || z < -20 || z > 40) {
      return true;
    }

    // Wall collisions
    for (const wall of mapData.walls) {
      if ((wall as any).isDoor && unlockedDoors.includes((wall as any).doorId)) {
        continue;
      }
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
      keys.current[e.key.toLowerCase()] = true;
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      keys.current[e.key.toLowerCase()] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    let animationFrameId: number;

    const updatePosition = () => {
      let dx = 0;
      let dz = 0;

      if (keys.current['w'] || keys.current['arrowup']) {
        dx -= speed;
        dz -= speed;
      }
      if (keys.current['s'] || keys.current['arrowdown']) {
        dx += speed;
        dz += speed;
      }
      if (keys.current['a'] || keys.current['arrowleft']) {
        dx -= speed;
        dz += speed;
      }
      if (keys.current['d'] || keys.current['arrowright']) {
        dx += speed;
        dz -= speed;
      }

      // Normalize diagonal movement
      if (dx !== 0 && dz !== 0) {
        const length = Math.sqrt(dx * dx + dz * dz);
        // We want the total speed to match the intended speed, but isometric diagonal is tricky.
        // For simplicity, just reduce the combined speed slightly.
        dx = (dx / length) * speed * 1.414;
        dz = (dz / length) * speed * 1.414;
      }

      if (dx !== 0 || dz !== 0) {
        let newX = positionRef.current.x + dx;
        let newZ = positionRef.current.z + dz;

        // Slide along walls if colliding
        if (checkCollision(newX, newZ)) {
          if (!checkCollision(newX, positionRef.current.z)) {
            newZ = positionRef.current.z;
          } else if (!checkCollision(positionRef.current.x, newZ)) {
            newX = positionRef.current.x;
          } else {
            newX = positionRef.current.x;
            newZ = positionRef.current.z;
          }
        }

        if (newX !== positionRef.current.x || newZ !== positionRef.current.z) {
          positionRef.current = { x: newX, y: 0, z: newZ };
          setPosition(positionRef.current);
        }
      }

      animationFrameId = requestAnimationFrame(updatePosition);
    };

    animationFrameId = requestAnimationFrame(updatePosition);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return position;
};
