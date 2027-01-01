/**
 * Single source of truth for the London Christmas city layout.
 * Regent Street runs North-South along Z (x in [-7, +7] road, sidewalks [-13, -7] and [7, 13]).
 * Covent Garden Christmas Market opens to the East (+X) between z = -18 and z = +6.
 */

export const ROAD_HALF_WIDTH = 7;
export const SIDEWALK_OUTER_X = 13;
export const SIDEWALK_HEIGHT = 0.22;

export const MARKET_BOUNDS = {
  minX: 13,
  maxX: 46,
  minZ: -24,
  maxZ: 12,
  centerX: 29.5,
  centerZ: -6,
};

export const MARKET_OPENING = {
  minZ: -18,
  maxZ: 6,
};

export const RINK_BOUNDS = {
  minX: -11,
  maxX: 11,
  minZ: 39,
  maxZ: 55,
  centerX: 0,
  centerZ: 47,
};

export const WORLD_BOUNDS = {
  minX: -12.4,
  maxX: 44.5,
  minZ: -51.5,
  maxZ: 57.2,
  newYearMaxZ: 74.5,
  newYearMinX: -24.0,
  newYearMaxX: 24.0,
};

/**
 * Returns true if (x, z) is on the outdoor ice skating rink surface.
 */
export function isOnIceRink(x, z) {
  return (
    x >= RINK_BOUNDS.minX + 0.5 &&
    x <= RINK_BOUNDS.maxX - 0.5 &&
    z >= RINK_BOUNDS.minZ + 0.5 &&
    z <= RINK_BOUNDS.maxZ - 0.5
  );
}

/**
 * Returns the walkable ground elevation at (x, z), smoothly ramping
 * across curbs so stepping onto sidewalks and the market plaza feels natural.
 */
export function getGroundHeight(x, z) {
  // Smooth 0.45m curb transition along Regent Street
  const smoothStep = (edge0, edge1, val) => {
    const t = Math.max(0, Math.min(1, (val - edge0) / (edge1 - edge0)));
    return t * t * (3 - 2 * t);
  };

  // Sidewalks & Covent Garden market plaza are raised to SIDEWALK_HEIGHT
  // South of z=35 (around the ice skating rink), keep flat level ground
  if (z > 36) {
    return 0.0;
  }
  const eastSide = smoothStep(ROAD_HALF_WIDTH - 0.15, ROAD_HALF_WIDTH + 0.35, x);
  const westSide = smoothStep(ROAD_HALF_WIDTH - 0.15, ROAD_HALF_WIDTH + 0.35, -x);

  return Math.max(eastSide, westSide) * SIDEWALK_HEIGHT;
}

/**
 * Checks whether (x, z) lies inside the Covent Garden opening east of Regent Street.
 */
export function isInMarketOpening(z) {
  return z >= MARKET_OPENING.minZ && z <= MARKET_OPENING.maxZ;
}

/**
 * Smooth circle-vs-AABB push-out on the XZ plane.
 */
export function resolveBoxCollider(pos, radius, box) {
  const closestX = Math.max(box.minX, Math.min(pos.x, box.maxX));
  const closestZ = Math.max(box.minZ, Math.min(pos.z, box.maxZ));

  const dx = pos.x - closestX;
  const dz = pos.z - closestZ;
  const distSq = dx * dx + dz * dz;

  if (distSq >= radius * radius) return;

  if (distSq > 1e-6) {
    const dist = Math.sqrt(distSq);
    const overlap = radius - dist;
    pos.x += (dx / dist) * overlap;
    pos.z += (dz / dist) * overlap;
  } else {
    // Center is inside box; push out along the shallowest axis
    const left = Math.abs(pos.x - box.minX);
    const right = Math.abs(box.maxX - pos.x);
    const top = Math.abs(pos.z - box.minZ);
    const bottom = Math.abs(box.maxZ - pos.z);
    const m = Math.min(left, right, top, bottom);
    if (m === left) pos.x = box.minX - radius;
    else if (m === right) pos.x = box.maxX + radius;
    else if (m === top) pos.z = box.minZ - radius;
    else pos.z = box.maxZ + radius;
  }
}

/**
 * Smooth circle-vs-circle push-out on the XZ plane.
 */
export function resolveCircleCollider(pos, radius, circle) {
  const dx = pos.x - circle.x;
  const dz = pos.z - circle.z;
  const dist = Math.hypot(dx, dz);
  const minDist = radius + circle.radius;
  if (dist < minDist) {
    const nx = dist > 0.0001 ? dx / dist : 1;
    const nz = dist > 0.0001 ? dz / dist : 0;
    pos.x = circle.x + nx * minDist;
    pos.z = circle.z + nz * minDist;
  }
}
