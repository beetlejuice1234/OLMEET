import React from 'react';
import mapData from '../data/map.json';
import { TILE_SIZE } from './World';

interface MapProps {
  unlockedDoors: string[];
}

export const Map: React.FC<MapProps> = ({ unlockedDoors }) => {
  return (
    <>
      {/* Base Grid Background */}
      <div className="absolute inset-0 pointer-events-none" style={{
        backgroundImage: 'linear-gradient(#333 1px, transparent 1px), linear-gradient(90deg, #333 1px, transparent 1px)',
        backgroundSize: `${TILE_SIZE}px ${TILE_SIZE}px`,
        width: '4000px', height: '4000px', left: '-2000px', top: '-2000px',
        opacity: 0.1
      }} />

      {/* Floors */}
      {/* Grass */}
      <div className="absolute bg-[#2d4c1e] shadow-inner" style={{ left: -30 * TILE_SIZE, top: 21 * TILE_SIZE, width: 80 * TILE_SIZE, height: 40 * TILE_SIZE }} /> 
      {/* Road */}
      <div className="absolute bg-[#222]" style={{ left: -30 * TILE_SIZE, top: 24 * TILE_SIZE, width: 80 * TILE_SIZE, height: 10 * TILE_SIZE }} /> 
      <div className="absolute bg-[#ddaa00]" style={{ left: -30 * TILE_SIZE, top: 28.9 * TILE_SIZE, width: 80 * TILE_SIZE, height: 0.2 * TILE_SIZE }} />
      {/* Sidewalk */}
      <div className="absolute bg-[#666]" style={{ left: -30 * TILE_SIZE, top: 20 * TILE_SIZE, width: 80 * TILE_SIZE, height: 4 * TILE_SIZE }} /> 
      
      {/* Office Base */}
      <div className="absolute bg-[#999]" style={{ left: -15 * TILE_SIZE, top: 0 * TILE_SIZE, width: 40 * TILE_SIZE, height: 20 * TILE_SIZE }} /> 
      {/* Lounge */}
      <div className="absolute bg-[#8b5a2b]" style={{ left: -14 * TILE_SIZE, top: 1 * TILE_SIZE, width: 12 * TILE_SIZE, height: 19 * TILE_SIZE }} /> 
      {/* Glass Room */}
      <div className="absolute bg-[#224466]" style={{ left: 11 * TILE_SIZE, top: 1 * TILE_SIZE, width: 14 * TILE_SIZE, height: 9 * TILE_SIZE }} /> 
      {/* Private Room */}
      <div className="absolute bg-[#442222]" style={{ left: 11 * TILE_SIZE, top: 11 * TILE_SIZE, width: 14 * TILE_SIZE, height: 9 * TILE_SIZE }} /> 

      {/* Walls */}
      {mapData.walls.map((wall, i) => {
        if ((wall as any).isDoor && unlockedDoors.includes((wall as any).doorId)) return null;
        const isGlass = wall.color === '#88ccff';
        return (
          <div key={`wall-${i}`} className="absolute rounded-sm" style={{
            left: wall.x * TILE_SIZE,
            top: wall.z * TILE_SIZE,
            width: wall.w * TILE_SIZE,
            height: wall.h * TILE_SIZE,
            backgroundColor: wall.color || '#555',
            opacity: isGlass ? 0.4 : 1,
            boxShadow: isGlass ? 'none' : '2px 2px 15px rgba(0,0,0,0.5)',
            zIndex: 10
          }} />
        )
      })}

      {/* Props */}
      {(mapData as any).props?.map((prop: any, i: number) => {
        let bg = prop.color || '#fff';
        let br = '4px';
        let text = '';
        let border = 'none';
        
        if (prop.type === 'pool-table') { bg = '#1a8c27'; border = '6px solid #4a3018'; text = '🎱'; }
        else if (prop.type === 'tree') { bg = '#228822'; br = '50%'; text = '🌳'; }
        else if (prop.type === 'bean-bag') { bg = prop.color; br = '50%'; border = '2px solid rgba(0,0,0,0.2)'; }
        else if (prop.type === 'desk' || prop.type === 'table' || prop.type === 'conference-table' || prop.type === 'premium-table') { bg = '#8b5a2b'; }
        else if (prop.type === 'sofa') { bg = '#444'; br = '8px'; border = '2px solid #222'; }
        else if (prop.type === 'chair') { bg = '#333'; br = '50%'; }
        else if (prop.type === 'car') { bg = '#cc2222'; br = '8px'; text = '🚗'; }
        else if (prop.type === 'tv' || prop.type === 'premium-tv') { bg = '#000'; text = '📺'; border = '2px solid #333'; }
        else if (prop.type === 'ac-unit') { bg = '#eee'; border = '1px solid #ccc'; }
        else if (prop.type === 'plant') { bg = '#11aa11'; br = '50%'; text = '🌿'; }

        return (
          <div key={`prop-${i}`} className="absolute flex items-center justify-center font-bold" style={{
            left: (prop.x - prop.w/2) * TILE_SIZE,
            top: (prop.z - prop.h/2) * TILE_SIZE,
            width: prop.w * TILE_SIZE,
            height: prop.h * TILE_SIZE,
            backgroundColor: bg,
            borderRadius: br,
            border: border,
            boxShadow: '2px 2px 8px rgba(0,0,0,0.4)',
            zIndex: 5,
            fontSize: `${Math.min(prop.w, prop.h) * TILE_SIZE * 0.6}px`,
            transform: prop.rot ? `rotate(${prop.rot}rad)` : 'none'
          }}>
            {text}
          </div>
        )
      })}
    </>
  );
};
