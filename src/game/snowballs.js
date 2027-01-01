import * as THREE from 'three';
import { getGroundHeight } from './worldLayout.js';

/**
 * Interactive snowball throw system with particle puffs, gentle gravity arcs,
 * and playful friendly-NPC hit detection.
 */
export function createSnowballSystem() {
  const group = new THREE.Group();
  group.name = 'snowballs';

  const ballGeo = new THREE.SphereGeometry(0.18, 10, 8);
  const ballMat = new THREE.MeshStandardMaterial({
    color: '#f2f7ff',
    roughness: 0.72,
    emissive: '#9cb8e0',
    emissiveIntensity: 0.18,
  });

  const puffGeo = new THREE.SphereGeometry(0.085, 6, 6);
  const puffMat = new THREE.MeshBasicMaterial({
    color: '#f2f8ff',
    transparent: true,
    opacity: 0.9,
  });

  const activeBalls = [];
  const particles = [];

  const spawnSnowPuff = (x, y, z, count = 12) => {
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(puffGeo, puffMat.clone());
      m.position.set(x, y, z);
      group.add(m);
      const ang = Math.random() * Math.PI * 2;
      const spd = 1.4 + Math.random() * 2.8;
      particles.push({
        mesh: m,
        vx: Math.cos(ang) * spd,
        vy: 1.2 + Math.random() * 2.6,
        vz: Math.sin(ang) * spd,
        age: 0,
        life: 0.45 + Math.random() * 0.25,
      });
    }
  };

  return {
    group,

    spawnScoopPuff(pos) {
      spawnSnowPuff(pos.x, pos.y + 0.45, pos.z, 8);
    },

    throwFrom(playerPos, facingAngle) {
      const ball = new THREE.Mesh(ballGeo, ballMat);
      const dirX = Math.sin(facingAngle);
      const dirZ = Math.cos(facingAngle);

      ball.position.set(
        playerPos.x + dirX * 0.75,
        playerPos.y + 1.38,
        playerPos.z + dirZ * 0.75
      );
      ball.castShadow = true;
      group.add(ball);

      const speed = 17.5;
      activeBalls.push({
        mesh: ball,
        vx: dirX * speed,
        vy: 3.1,
        vz: dirZ * speed,
        age: 0,
        maxAge: 2.2,
      });
    },

    update(dt, time, npcSystem, boxColliders, onNpcHit) {
      const npcs = npcSystem ? npcSystem.getNPCs() : [];

      for (let i = activeBalls.length - 1; i >= 0; i--) {
        const b = activeBalls[i];
        b.age += dt;
        b.vy -= 12.0 * dt;

        b.mesh.position.x += b.vx * dt;
        b.mesh.position.y += b.vy * dt;
        b.mesh.position.z += b.vz * dt;

        // Subtle trail speck
        if (Math.random() < 0.45) {
          const speck = new THREE.Mesh(puffGeo, puffMat.clone());
          speck.scale.setScalar(0.45);
          speck.position.copy(b.mesh.position);
          group.add(speck);
          particles.push({
            mesh: speck,
            vx: (Math.random() - 0.5) * 0.4,
            vy: (Math.random() - 0.5) * 0.3,
            vz: (Math.random() - 0.5) * 0.4,
            age: 0,
            life: 0.25,
          });
        }

        let hit = false;

        // Check playful friendly NPC hit!
        for (let n = 0; n < npcs.length; n++) {
          const npc = npcs[n];
          const nx = npc.npc.position.x;
          const nz = npc.npc.position.z;
          const ny = npc.npc.position.y + 1.05;
          const dist = Math.hypot(
            b.mesh.position.x - nx,
            b.mesh.position.y - ny,
            b.mesh.position.z - nz
          );
          if (dist < 0.85) {
            spawnSnowPuff(b.mesh.position.x, b.mesh.position.y, b.mesh.position.z, 14);
            npcSystem.reactToHit(npc, time);
            if (onNpcHit) onNpcHit(npc);
            hit = true;
            break;
          }
        }

        // Check building/stall box colliders
        if (!hit && boxColliders) {
          for (let c = 0; c < boxColliders.length; c++) {
            const box = boxColliders[c];
            if (
              b.mesh.position.x >= box.minX &&
              b.mesh.position.x <= box.maxX &&
              b.mesh.position.z >= box.minZ &&
              b.mesh.position.z <= box.maxZ &&
              b.mesh.position.y <= 3.6
            ) {
              spawnSnowPuff(b.mesh.position.x, b.mesh.position.y, b.mesh.position.z, 9);
              hit = true;
              break;
            }
          }
        }

        // Ground impact
        const gY = getGroundHeight(b.mesh.position.x, b.mesh.position.z);
        if (!hit && b.mesh.position.y <= gY + 0.16) {
          spawnSnowPuff(b.mesh.position.x, gY + 0.2, b.mesh.position.z, 10);
          hit = true;
        }

        if (hit || b.age > b.maxAge) {
          group.remove(b.mesh);
          activeBalls.splice(i, 1);
        }
      }

      // Animate burst snow puff particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.age += dt;
        if (p.age >= p.life) {
          group.remove(p.mesh);
          p.mesh.material.dispose();
          particles.splice(i, 1);
          continue;
        }
        p.vy -= 7.5 * dt;
        p.mesh.position.x += p.vx * dt;
        p.mesh.position.y += p.vy * dt;
        p.mesh.position.z += p.vz * dt;
        const frac = p.age / p.life;
        p.mesh.material.opacity = (1 - frac) * 0.9;
        p.mesh.scale.setScalar(0.6 + frac * 0.8);
      }
    },
  };
}
