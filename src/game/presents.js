import * as THREE from 'three';
import { getGroundHeight } from './worldLayout.js';
import { createGlowTexture } from './textures.js';

/**
 * 20 collectible Christmas presents hidden across Regent Street,
 * Covent Garden Market, and the outdoor Ice Skating Rink.
 */
const PRESENT_SPOTS = [
  // Regent Street (10)
  { x: 0.0, z: 12.2, color: '#cf2534', ribbon: '#f5cb62' },   // 1. Right ahead near spawn!
  { x: -10.8, z: 18.0, color: '#1f6145', ribbon: '#f5cb62' }, // 2. West sidewalk near Regent Toys
  { x: 10.6, z: 14.5, color: '#274d8c', ribbon: '#f0e2c8' },  // 3. East sidewalk near London Gifts
  { x: -10.5, z: 4.2, color: '#8f295c', ribbon: '#f5cb62' },  // 4. West sidewalk near Royal Books
  { x: 10.2, z: 26.8, color: '#cf2534', ribbon: '#f0e2c8' },  // 5. South-east near phone booth
  { x: -10.2, z: -11.5, color: '#d49a2a', ribbon: '#b81d2b' },// 6. West near St. James Jewels
  { x: 9.8, z: -16.8, color: '#1f6145', ribbon: '#e85d6b' },  // 7. East near Underground sign
  { x: -10.6, z: -24.5, color: '#274d8c', ribbon: '#f5cb62' },// 8. North zebra crossing west
  { x: 10.2, z: -33.2, color: '#8f295c', ribbon: '#f0e2c8' }, // 9. East near Savile Tailors
  { x: 0.0, z: -45.5, color: '#cf2534', ribbon: '#f5cb62' },  // 10. In front of Regent Palace

  // Covent Garden Christmas Market (6)
  { x: 16.5, z: -6.0, color: '#d49a2a', ribbon: '#c42332' },  // 11. Inside market welcome arch
  { x: 25.8, z: -15.6, color: '#cf2534', ribbon: '#f5cb62' }, // 12. Between Hot Cocoa & Gingerbread
  { x: 34.0, z: -15.8, color: '#274d8c', ribbon: '#f5cb62' }, // 13. By Festive Sweets
  { x: 43.2, z: -6.0, color: '#1f6145', ribbon: '#f5cb62' },  // 14. Secret lane behind East stalls
  { x: 34.2, z: 3.8, color: '#8f295c', ribbon: '#f5cb62' },   // 15. Near Winter Candles
  { x: 25.8, z: 3.6, color: '#d49a2a', ribbon: '#1f6145' },   // 16. Near Christmas Food

  // Outdoor Ice Skating Rink (4)
  { x: -8.6, z: 41.4, color: '#274d8c', ribbon: '#f0e2c8' },  // 17. NW rink corner
  { x: 8.6, z: 41.4, color: '#cf2534', ribbon: '#f5cb62' },   // 18. NE rink corner
  { x: 0.0, z: 52.8, color: '#1f6145', ribbon: '#f5cb62' },   // 19. Far center of the ice!
  { x: -8.2, z: 52.2, color: '#8f295c', ribbon: '#f0e2c8' },  // 20. SW rink corner
];

export function createPresentHunt() {
  const group = new THREE.Group();
  group.name = 'present-hunt';

  const glowTex = createGlowTexture(
    'rgba(255, 240, 175, 0.95)',
    'rgba(255, 198, 86, 0.36)',
    'rgba(255, 150, 40, 0.0)'
  );

  const boxGeo = new THREE.BoxGeometry(0.62, 0.52, 0.62);
  const lidGeo = new THREE.BoxGeometry(0.68, 0.14, 0.68);
  const ribAGeo = new THREE.BoxGeometry(0.69, 0.56, 0.1);
  const ribBGeo = new THREE.BoxGeometry(0.1, 0.56, 0.69);
  const bowGeo = new THREE.TorusGeometry(0.11, 0.036, 6, 12);

  const presents = PRESENT_SPOTS.map((spot, idx) => {
    const item = new THREE.Group();
    const baseY = getGroundHeight(spot.x, spot.z) + 0.42;
    item.position.set(spot.x, baseY, spot.z);

    const wrapMat = new THREE.MeshStandardMaterial({
      color: spot.color,
      roughness: 0.36,
      metalness: 0.15,
      emissive: spot.color,
      emissiveIntensity: 0.22,
    });
    const ribMat = new THREE.MeshStandardMaterial({
      color: spot.ribbon,
      roughness: 0.25,
      metalness: 0.72,
      emissive: '#5e4210',
      emissiveIntensity: 0.3,
    });

    const box = new THREE.Mesh(boxGeo, wrapMat);
    box.castShadow = true;
    item.add(box);

    const lid = new THREE.Mesh(lidGeo, wrapMat);
    lid.position.y = 0.26;
    item.add(lid);

    item.add(new THREE.Mesh(ribAGeo, ribMat));
    item.add(new THREE.Mesh(ribBGeo, ribMat));

    const bowA = new THREE.Mesh(bowGeo, ribMat);
    bowA.position.set(-0.08, 0.38, 0);
    bowA.rotation.y = Math.PI / 4;
    item.add(bowA);
    const bowB = new THREE.Mesh(bowGeo, ribMat);
    bowB.position.set(0.08, 0.38, 0);
    bowB.rotation.y = -Math.PI / 4;
    item.add(bowB);

    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    halo.position.y = 0.12;
    halo.scale.set(1.9, 1.9, 1);
    item.add(halo);

    group.add(item);

    return {
      id: idx,
      x: spot.x,
      z: spot.z,
      baseY,
      mesh: item,
      halo,
      collected: false,
      phase: idx * 0.7,
    };
  });

  // Burst sparkles when collecting a present
  const bursts = [];
  const sparkGeo = new THREE.SphereGeometry(0.07, 6, 6);
  const sparkMat = new THREE.MeshBasicMaterial({ color: '#ffe68f' });

  const spawnBurst = (x, y, z) => {
    for (let i = 0; i < 14; i++) {
      const m = new THREE.Mesh(sparkGeo, sparkMat);
      m.position.set(x, y, z);
      group.add(m);
      const ang = (i / 14) * Math.PI * 2;
      const spd = 2.0 + Math.random() * 2.4;
      bursts.push({
        mesh: m,
        vx: Math.cos(ang) * spd,
        vy: 2.2 + Math.random() * 2.6,
        vz: Math.sin(ang) * spd,
        life: 0.65,
        age: 0,
      });
    }
  };

  return {
    group,
    total: presents.length,

    getNearbyPresent(playerPos) {
      let best = null;
      let bestDist = Infinity;
      for (let i = 0; i < presents.length; i++) {
        const p = presents[i];
        if (p.collected) continue;
        const d = Math.hypot(playerPos.x - p.x, playerPos.z - p.z);
        if (d < 2.6 && d < bestDist) {
          bestDist = d;
          best = p;
        }
      }
      return best;
    },

    restoreCollected(ids = []) {
      const set = new Set(ids);
      for (let i = 0; i < presents.length; i++) {
        const p = presents[i];
        p.collected = set.has(p.id);
        p.mesh.visible = !p.collected;
      }
    },

    reset() {
      for (let i = 0; i < presents.length; i++) {
        presents[i].collected = false;
        presents[i].mesh.visible = true;
      }
    },

    collect(present) {
      if (!present || present.collected) return false;
      present.collected = true;
      present.mesh.visible = false;
      spawnBurst(present.x, present.baseY + 0.25, present.z);
      return true;
    },

    update(dt, time) {
      for (let i = 0; i < presents.length; i++) {
        const p = presents[i];
        if (p.collected) continue;
        p.mesh.position.y = p.baseY + Math.sin(time * 2.6 + p.phase) * 0.14;
        p.mesh.rotation.y += dt * 0.85;
        p.halo.material.opacity = 0.56 + Math.sin(time * 3.4 + p.phase) * 0.22;
      }

      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        b.age += dt;
        if (b.age >= b.life) {
          group.remove(b.mesh);
          bursts.splice(i, 1);
          continue;
        }
        b.vy -= 6.5 * dt;
        b.mesh.position.x += b.vx * dt;
        b.mesh.position.y += b.vy * dt;
        b.mesh.position.z += b.vz * dt;
        const s = 1 - b.age / b.life;
        b.mesh.scale.setScalar(Math.max(0.05, s));
      }
    },
  };
}
