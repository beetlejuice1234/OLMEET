import { useMemo } from 'react';
import mapData from '../data/map.json';

export interface Zone {
  id: string;
  type: 'public' | 'glass' | 'private' | 'interaction';
  action?: string;
  x: number;
  z: number;
  w: number;
  h: number;
}

export const getZoneAt = (x: number, z: number): Zone | undefined => {
  return mapData.zones.find((zone) => {
    return (
      x >= zone.x &&
      x <= zone.x + zone.w &&
      z >= zone.z &&
      z <= zone.z + zone.h
    );
  }) as Zone | undefined;
};

export const useZones = (position: { x: number; z: number }) => {
  const currentZone = useMemo(() => {
    return getZoneAt(position.x, position.z);
  }, [position.x, position.z]);

  return currentZone;
};
