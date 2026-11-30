// Automatic sliding doors in every doorway (layout.js `doors`): two panels that slide apart into the wall when
// someone (you, an agent, a visitor) comes near, and close behind them. Glass in glass walls and at the entrance,
// wood with a glass strip in solid walls. With the walls up to the ceiling (boss mode, inside) a panel of wall closes
// the space above the door. Over each door, on each side, a sign names the room it leads into.
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useOffice, positions } from './store.js';
import { TOP as ROOF_TOP } from './Roof.jsx';

const NEAR = 1.9;      // grid units: how close someone comes before it opens
const DOOR_H = 2.3;
const SIGN_W = 1.7, SIGN_H = 0.3;

/** The sign's face: the room's name, white on dark, shrunk to fit. */
function signTexture(text) {
  const c = document.createElement('canvas');
  c.width = 640; c.height = 112;
  const g = c.getContext('2d');
  g.fillStyle = '#1b2430'; g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = '#1f7ae0'; g.fillRect(0, 0, 12, c.height);
  let size = 58;
  g.font = `700 ${size}px Inter, system-ui, sans-serif`;
  while (size > 26 && g.measureText(text).width > c.width - 60) { size -= 2; g.font = `700 ${size}px Inter, system-ui, sans-serif`; }
  g.fillStyle = '#f4f7fb'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, c.width / 2 + 6, c.height / 2 + 3);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** One sign over the door, on the side facing +z of the door's own frame (side = 1) or -z (side = -1). */
function Sign({ text, y, side, depth }) {
  const tex = useMemo(() => signTexture(text), [text]);
  useEffect(() => () => tex.dispose(), [tex]);
  return (
    <group position={[0, y, side * depth]} rotation-y={side > 0 ? 0 : Math.PI}>
      <mesh><boxGeometry args={[SIGN_W + 0.04, SIGN_H + 0.04, 0.03]} /><meshStandardMaterial color="#3a3f48" metalness={0.5} roughness={0.4} /></mesh>
      <mesh position-z={0.016}><planeGeometry args={[SIGN_W, SIGN_H]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
    </group>
  );
}

/** The rooms on each side of a door: [the side with the lower grid number, the higher]. The open floor has no name. */
function doorRooms(L, d) {
  const m = Math.round((d.a + d.b) / 2);
  const at = (k) => (d.dir === 'h' ? L.roomAt([m, d.at + k]) : L.roomAt([d.at + k, m]));
  const name = (r) => (r && r.kind !== 'corridor' ? r.name || '' : '');
  return [name(at(-1)), name(at(1))];
}

function Door({ L, d, full }) {
  const len = d.b - d.a + 1;
  const mid = (d.a + d.b) / 2;
  const gx = d.dir === 'h' ? mid : d.at, gz = d.dir === 'h' ? d.at : mid;
  const [wx, wz] = L.toWorld([gx, gz]);
  const solid = d.type === 'solid';
  const wallH = full ? ROOF_TOP - 0.34 : solid || d.type === 'outer' ? 1.3 : 1.5;
  const h = Math.min(DOOR_H, wallH);
  const t = d.type === 'outer' ? 0.1 : 0.06;
  const half = len / 2 - 0.02;
  // the sign on each side names the room behind the door: seen from the higher side, the lower side's room
  const [lowRoom, highRoom] = useMemo(() => doorRooms(L, d), [L, d]);
  const signY = h + 0.08 + SIGN_H / 2 + 0.06;
  const signDepth = Math.max(t + 0.06, solid || d.type === 'outer' ? 0.14 : 0.08) / 2 + 0.02;
  const left = useRef(), right = useRef();
  const open = useRef(0);
  const tick = useRef(0);
  const wanted = useRef(false);
  useFrame((_, dt) => {
    // who is near: checked a few times a second, the sliding itself every frame
    if (!(tick.current++ % 5)) {
      wanted.current = false;
      for (const [id, p] of Object.entries(positions)) {
        if (!p || p.deck) continue;
        if (id === 'boss' && !useOffice.getState().boss) continue;
        if (Math.abs(p.x - gx) < NEAR + len / 2 - 0.5 && Math.abs(p.z - gz) < NEAR + len / 2 - 0.5 && Math.hypot(p.x - gx, p.z - gz) < NEAR + len / 2 - 0.4) { wanted.current = true; break; }
      }
    }
    const target = wanted.current ? 1 : 0;
    open.current += (target - open.current) * Math.min(1, dt * (target ? 7 : 3.5));
    const slide = len / 4 + open.current * (half - 0.05);
    if (left.current) left.current.position.x = -slide;
    if (right.current) right.current.position.x = slide;
  });
  const panel = useMemo(() => (solid
    ? <meshStandardMaterial color="#c9a27a" roughness={0.55} />
    : <meshStandardMaterial color="#d6ebf7" transparent opacity={0.3} roughness={0.05} metalness={0.25} depthWrite={false} />), [solid]);
  const Panel = ({ r }) => (
    <group ref={r}>
      <mesh position-y={h / 2} castShadow={solid}><boxGeometry args={[half, h - 0.02, t]} />{panel}</mesh>
      {/* a handle bar, and on a wooden door a glass strip to see through */}
      <mesh position={[0, 1.05, t / 2 + 0.02]}><boxGeometry args={[0.04, 0.5, 0.03]} /><meshStandardMaterial color="#9aa0a8" metalness={0.8} roughness={0.3} /></mesh>
      {solid && <mesh position={[0, h * 0.62, t / 2 + 0.002]}><planeGeometry args={[0.16, h * 0.5]} /><meshStandardMaterial color="#a9cfe6" roughness={0.1} metalness={0.3} /></mesh>}
      {!solid && <mesh position-y={h - 0.03}><boxGeometry args={[half, 0.05, t + 0.01]} /><meshStandardMaterial color="#5c6470" metalness={0.6} roughness={0.35} /></mesh>}
    </group>
  );
  return (
    <group position={[wx, 0, wz]} rotation-y={d.dir === 'h' ? 0 : Math.PI / 2}>
      <Panel r={left} />
      <Panel r={right} />
      {/* the track over the door */}
      <mesh position-y={h + 0.04}><boxGeometry args={[len + 0.1, 0.08, t + 0.06]} /><meshStandardMaterial color="#3a3f48" metalness={0.5} roughness={0.4} /></mesh>
      {/* the room names over the door */}
      {lowRoom && <Sign text={lowRoom} y={signY} side={1} depth={signDepth} />}
      {highRoom && <Sign text={highRoom} y={signY} side={-1} depth={signDepth} />}
      {/* the wall above the door, when the walls go up to the ceiling */}
      {wallH - h > 0.1 && (
        <mesh position-y={h + 0.08 + (wallH - h - 0.08) / 2}>
          <boxGeometry args={[len, wallH - h - 0.08, solid || d.type === 'outer' ? 0.14 : 0.08]} />
          {solid || d.type === 'outer'
            ? <meshStandardMaterial color="#f3efe8" roughness={0.92} />
            : <meshStandardMaterial color="#d6ebf7" transparent opacity={0.16} roughness={0.02} metalness={0.2} depthWrite={false} />}
        </mesh>
      )}
    </group>
  );
}

export default function Doors({ L }) {
  const full = useOffice((s) => s.boss && !s.bossOutside);
  return (L.doors ?? []).map((d, i) => <Door key={`${L.key}-d${i}`} L={L} d={d} full={full} />);
}
