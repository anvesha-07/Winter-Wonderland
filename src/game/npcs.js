import * as THREE from 'three';
import { getGroundHeight } from './worldLayout.js';
import { createArticulatedHuman } from './humanoid.js';

/**
 * Stylized-realistic articulated London NPCs:
 * shoppers admiring Regent Street displays, chatting friends,
 * and cozy visitors strolling around Covent Garden Christmas Market.
 */
export function createCityNPCs() {
  const group = new THREE.Group();
  group.name = 'london-npcs';

  const buildNPC = (coatColor, scarfColor, hatColor, prop = null) => {
    const { root, joints } = createArticulatedHuman({
      coatColor,
      scarfColor,
      hatColor,
      prop,
    });
    return {
      npc: root,
      leftLeg: joints.leftLeg,
      rightLeg: joints.rightLeg,
      leftArm: joints.leftArm,
      rightArm: joints.rightArm,
      head: joints.head,
    };
  };

  // Curated NPCs: mix of gentle strolling pairs & standing window shoppers
  const npcSpecs = [
    // Regent Street West sidewalk shoppers
    { x: -10.5, z: 7.5, ry: -Math.PI / 2, coat: '#244738', scarf: '#e8d7bd', hat: '#5e1f26', stroll: false },
    { x: -9.8, z: -6.2, ry: -Math.PI / 2, coat: '#233b66', scarf: '#f0c869', hat: '#1e2836', stroll: false },
    { x: -9.4, z: 20.0, ry: Math.PI, coat: '#73355c', scarf: '#e8e0d4', hat: '#262936', stroll: true, ax: -9.4, az: 20, bx: -9.4, bz: 11.5, speed: 0.2 },

    // Regent Street East sidewalk shoppers
    { x: 10.6, z: 16.5, ry: Math.PI / 2, coat: '#8a5a2b', scarf: '#f0e5d2', hat: '#1d362c', stroll: false },
    { x: 9.8, z: -26.5, ry: Math.PI / 2, coat: '#384b6e', scarf: '#c92e3b', hat: '#1d222c', stroll: false },
    { x: 9.2, z: 2.0, ry: -Math.PI / 2, coat: '#2e5947', scarf: '#f2cf7c', hat: '#2b1e24', stroll: true, ax: 9.2, az: 2.5, bx: 15.8, bz: -3.5, speed: 0.22 },

    // Covent Garden Christmas Market cozy crowd (clear of benches, braziers & all 10 stalls)
    { x: 23.0, z: -14.2, ry: -0.25, coat: '#8f2c36', scarf: '#f0e6d2', hat: '#222b3d', stroll: false, prop: 'cocoa' },
    { x: 29.5, z: -15.4, ry: 0.0, coat: '#21385e', scarf: '#e6c063', hat: '#3d242a', stroll: false, prop: null },
    { x: 36.0, z: -13.8, ry: 0.2, coat: '#b07b38', scarf: '#f4ead8', hat: '#1c3b30', stroll: false, prop: 'gift' },
    { x: 38.0, z: -6.0, ry: Math.PI / 2, coat: '#5c2a4b', scarf: '#f0dfc4', hat: '#1f232b', stroll: false, prop: 'gift' },
    { x: 30.2, z: 3.3, ry: Math.PI, coat: '#1e523e', scarf: '#d43340', hat: '#242936', stroll: false, prop: 'cocoa' },
    { x: 22.8, z: 2.2, ry: 2.7, coat: '#703d22', scarf: '#f5d98a', hat: '#1e2c45', stroll: false, prop: null },
    // Extra lively shoppers admiring Toys, Mulled Wine & central tree
    { x: 21.8, z: -10.8, ry: -1.1, coat: '#2d4b78', scarf: '#f5d88c', hat: '#8c222e', stroll: false, prop: 'gift' },
    { x: 21.6, z: -0.9, ry: -2.0, coat: '#7d2940', scarf: '#f2e8d4', hat: '#1f362c', stroll: false, prop: 'cocoa' },
    { x: 26.8, z: -1.6, ry: 0.9, coat: '#2e5745', scarf: '#f2c970', hat: '#262b38', stroll: false, prop: null },
    { x: 34.8, z: -1.2, ry: -0.8, coat: '#8a5d2e', scarf: '#f0e5d2', hat: '#5e1e26', stroll: false, prop: 'gift' },
    // Gentle strolling visitors walking natural loops around the central market promenade
    { x: 20.6, z: -6.0, ry: 0, coat: '#2a5a4a', scarf: '#f4ead8', hat: '#8f2230', stroll: true, ax: 20.6, az: -9.5, bx: 20.6, bz: -2.5, speed: 0.22, prop: 'gift' },
    { x: 25.0, z: -13.0, ry: 0, coat: '#3a4a69', scarf: '#f4d582', hat: '#5e1e26', stroll: true, ax: 24.5, az: -13.0, bx: 34.5, bz: -13.0, speed: 0.16, prop: null },
    { x: 37.8, z: -10.2, ry: 0, coat: '#8a3048', scarf: '#efe3cd', hat: '#1c2b3d', stroll: true, ax: 37.8, az: -11.2, bx: 37.8, bz: -0.8, speed: 0.19, prop: 'cocoa' },
    { x: 33.8, z: 2.2, ry: 0, coat: '#4e6338', scarf: '#f2c970', hat: '#2a1e24', stroll: true, ax: 25.0, az: 2.2, bx: 34.5, bz: 2.2, speed: 0.17, prop: 'gift' },
    { x: 32.8, z: -11.0, ry: 0, coat: '#3c4e75', scarf: '#e6c270', hat: '#1d2430', stroll: true, ax: 26.2, az: -11.0, bx: 33.2, bz: -11.0, speed: 0.18, prop: null },
    { x: 25.6, z: 0.6, ry: 0, coat: '#91384a', scarf: '#f0e2cc', hat: '#1d4a38', stroll: true, ax: 24.2, az: 0.6, bx: 33.8, bz: 0.6, speed: 0.15, prop: 'cocoa' },
  ];

  const entries = npcSpecs.map((spec, idx) => {
    const built = buildNPC(spec.coat, spec.scarf, spec.hat, spec.prop || null);
    const y = getGroundHeight(spec.x, spec.z);
    built.npc.position.set(spec.x, y, spec.z);
    built.npc.rotation.y = spec.ry;
    group.add(built.npc);
    return { ...spec, ...built, phase: idx * 1.1, reactTimer: 0 };
  });

  // Little playful golden cheer star floating momentarily above a hit shopper
  const starGeo = new THREE.OctahedronGeometry(0.16, 0);
  const starMat = new THREE.MeshBasicMaterial({ color: '#ffe57a' });

  return {
    group,
    getNPCs() {
      return entries;
    },
    reactToHit(entry) {
      entry.reactTimer = 1.05;
      if (!entry.cheerStar) {
        const s = new THREE.Mesh(starGeo, starMat);
        s.position.y = 2.15;
        entry.npc.add(s);
        entry.cheerStar = s;
      }
      entry.cheerStar.visible = true;
    },
    update(time, dt = 0.016) {
      for (let i = 0; i < entries.length; i++) {
        const e = entries[i];
        if (e.reactTimer > 0) {
          e.reactTimer = Math.max(0, e.reactTimer - dt);
          const hop = Math.abs(Math.sin(e.reactTimer * Math.PI * 3)) * 0.42;
          e.npc.position.y = getGroundHeight(e.npc.position.x, e.npc.position.z) + hop;
          e.npc.rotation.y += dt * 7.5;
          if (e.cheerStar) {
            e.cheerStar.rotation.y += dt * 5;
            e.cheerStar.position.y = 2.15 + hop * 0.3;
          }
          if (e.reactTimer === 0 && e.cheerStar) {
            e.cheerStar.visible = false;
          }
          continue;
        }
        if (e.stroll) {
          const t = (Math.sin(time * e.speed + e.phase) + 1) * 0.5;
          const nx = THREE.MathUtils.lerp(e.ax, e.bx, t);
          const nz = THREE.MathUtils.lerp(e.az, e.bz, t);
          const dirSign = Math.cos(time * e.speed + e.phase) >= 0 ? 1 : -1;
          e.npc.position.set(nx, getGroundHeight(nx, nz), nz);
          e.npc.rotation.y = Math.atan2((e.bx - e.ax) * dirSign, (e.bz - e.az) * dirSign);

          const stride = Math.sin(time * 5.2 + e.phase) * 0.42;
          e.leftLeg.rotation.x = stride;
          e.rightLeg.rotation.x = -stride;
          e.leftArm.rotation.x = -stride * 0.7;
          e.rightArm.rotation.x = stride * 0.7;
        } else {
          // Natural talking/gesturing idle animation
          e.npc.rotation.y = e.ry + Math.sin(time * 0.9 + e.phase) * 0.1;
          e.head.rotation.y = Math.sin(time * 0.75 + e.phase * 1.3) * 0.26;
          e.rightArm.rotation.x = -0.35 + Math.sin(time * 2.4 + e.phase) * 0.18;
          e.npc.position.y = getGroundHeight(e.x, e.z);
        }
      }
    },
  };
}
