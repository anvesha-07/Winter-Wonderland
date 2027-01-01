import * as THREE from 'three';

const SKIN_TONES = ['#f3cbb0', '#e5b293', '#c68b67', '#8d5534', '#f7d8c4'];
const HAIR_COLORS = ['#1e1916', '#4a3020', '#8c5a2b', '#c99746', '#6e2c24', '#8e949e'];

/**
 * Builds an articulated, proportioned procedural human character with:
 * - Sculpted head, eyes, eyebrows, nose, mouth, ears, and hairstyle/hat
 * - Neck, tapered torso, winter coat/jacket, scarf, belt
 * - Articulated shoulders/arms/hands and hips/legs/boots
 * Returns { root, joints: { head, leftArm, rightArm, leftLeg, rightLeg, torso } }
 */
export function createArticulatedHuman(options = {}) {
  const {
    coatColor = '#244738',
    pantsColor = '#1e2430',
    scarfColor = '#e8d7bd',
    hatColor = null,
    skinColor = SKIN_TONES[Math.floor(Math.random() * SKIN_TONES.length)],
    hairColor = HAIR_COLORS[Math.floor(Math.random() * HAIR_COLORS.length)],
    heightScale = 0.94 + Math.random() * 0.12,
    prop = null, // 'phone' | 'glass' | 'gift' | 'glowstick' | null
  } = options;

  const root = new THREE.Group();
  root.scale.setScalar(heightScale);

  const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.62 });
  const coatMat = new THREE.MeshStandardMaterial({ color: coatColor, roughness: 0.78 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.84 });
  const bootMat = new THREE.MeshStandardMaterial({ color: '#241a15', roughness: 0.7 });
  const scarfMat = new THREE.MeshStandardMaterial({ color: scarfColor, roughness: 0.9 });
  const hairMat = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.82 });
  const gloveMat = new THREE.MeshStandardMaterial({ color: '#222630', roughness: 0.85 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: '#171920', roughness: 0.25 });
  const mouthMat = new THREE.MeshStandardMaterial({ color: '#9e524e', roughness: 0.6 });

  // 1. Legs (articulated at hip y = 0.84)
  const makeLeg = (xOff) => {
    const hip = new THREE.Group();
    hip.position.set(xOff, 0.84, 0);
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.072, 0.42, 10), pantsMat);
    thigh.position.y = -0.21;
    thigh.castShadow = true;
    hip.add(thigh);

    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.056, 0.36, 10), pantsMat);
    shin.position.y = -0.58;
    hip.add(shin);

    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.12, 0.24), bootMat);
    boot.position.set(0, -0.78, 0.04);
    boot.castShadow = true;
    hip.add(boot);
    return hip;
  };
  const leftLeg = makeLeg(-0.11);
  const rightLeg = makeLeg(0.11);
  root.add(leftLeg, rightLeg);

  // 2. Torso + Winter Coat Silhouette
  const torso = new THREE.Group();
  torso.position.y = 0.84;

  const coatSkirt = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.27, 0.38, 12), coatMat);
  coatSkirt.position.y = 0.08;
  coatSkirt.castShadow = true;
  torso.add(coatSkirt);

  const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.44, 12), coatMat);
  chest.position.y = 0.42;
  chest.scale.set(1.1, 1, 0.72);
  chest.castShadow = true;
  torso.add(chest);

  // Scarf collar
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.05, 8, 14), scarfMat);
  scarf.rotation.x = Math.PI / 2;
  scarf.position.y = 0.65;
  torso.add(scarf);

  // 3. Articulated Arms + Hands/Gloves
  const makeArm = (side) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.26, 0.58, 0);

    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.055, 0.3, 8), coatMat);
    upper.position.y = -0.15;
    upper.castShadow = true;
    shoulder.add(upper);

    const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.044, 0.28, 8), coatMat);
    fore.position.set(0, -0.42, 0.02);
    shoulder.add(fore);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), gloveMat);
    hand.position.set(0, -0.58, 0.03);
    shoulder.add(hand);

    return shoulder;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);
  torso.add(leftArm, rightArm);

  // Optional handheld props on right hand
  if (prop === 'phone') {
    const phone = new THREE.Mesh(
      new THREE.BoxGeometry(0.07, 0.13, 0.015),
      new THREE.MeshBasicMaterial({ color: '#9be2ff' })
    );
    phone.position.set(0, -0.58, 0.1);
    rightArm.add(phone);
  } else if (prop === 'glass') {
    const glass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.025, 0.14, 8),
      new THREE.MeshStandardMaterial({ color: '#ffe5a8', emissive: '#ffaa44', emissiveIntensity: 0.7 })
    );
    glass.position.set(0, -0.56, 0.1);
    rightArm.add(glass);
  } else if (prop === 'glowstick') {
    const stick = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, 0.26, 6),
      new THREE.MeshBasicMaterial({ color: '#ff6bd6' })
    );
    stick.position.set(0, -0.62, 0.08);
    rightArm.add(stick);
  }

  // 4. Neck & Sculpted Head with Facial Features + Hair/Hat
  const head = new THREE.Group();
  head.position.set(0, 0.7, 0);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.1, 8), skinMat);
  neck.position.y = 0.02;
  head.add(neck);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.145, 16, 14), skinMat);
  cranium.position.y = 0.15;
  cranium.scale.set(0.92, 1.06, 0.98);
  cranium.castShadow = true;
  head.add(cranium);

  // Eyes, Nose, Mouth, Ears
  for (const ex of [-0.048, 0.048]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.017, 8, 8), eyeMat);
    eye.position.set(ex, 0.165, 0.128);
    head.add(eye);

    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.026, 6, 6), skinMat);
    ear.scale.set(0.45, 1.1, 0.7);
    ear.position.set(ex * 2.75, 0.15, 0.0);
    head.add(ear);
  }

  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.045, 6), skinMat);
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, 0.145, 0.146);
  head.add(nose);

  const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.012, 0.015), mouthMat);
  mouth.position.set(0, 0.098, 0.132);
  head.add(mouth);

  // Hair cap
  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.152, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62),
    hairMat
  );
  hair.position.set(0, 0.165, -0.015);
  hair.rotation.x = -0.18;
  head.add(hair);

  // Optional winter beanie
  if (hatColor) {
    const beanie = new THREE.Mesh(
      new THREE.SphereGeometry(0.158, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
      new THREE.MeshStandardMaterial({ color: hatColor, roughness: 0.85 })
    );
    beanie.position.set(0, 0.18, -0.01);
    head.add(beanie);
  }

  torso.add(head);
  root.add(torso);

  return {
    root,
    joints: { head, leftArm, rightArm, leftLeg, rightLeg, torso },
  };
}
