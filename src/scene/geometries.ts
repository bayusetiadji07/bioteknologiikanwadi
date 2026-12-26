import * as THREE from 'three';

/**
 * Traditional curved clay jar (guci tanah liat) using smooth LatheGeometry.
 * Pivot at bottom-center (y = 0).
 */
export function createGuciGeometry(): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.28, 0.0),
    new THREE.Vector2(0.32, 0.06),
    new THREE.Vector2(0.45, 0.25),
    new THREE.Vector2(0.56, 0.52),
    new THREE.Vector2(0.58, 0.78),
    new THREE.Vector2(0.50, 1.02),
    new THREE.Vector2(0.33, 1.18),
    new THREE.Vector2(0.26, 1.28),
    new THREE.Vector2(0.27, 1.38),
    new THREE.Vector2(0.33, 1.44),
    new THREE.Vector2(0.32, 1.48),
    new THREE.Vector2(0.24, 1.47),
    new THREE.Vector2(0.22, 1.30),
    new THREE.Vector2(0.28, 1.15),
  ];
  const geo = new THREE.LatheGeometry(pts, 32);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Curved glass jar (toples kaca) using LatheGeometry.
 * Pivot at bottom-center (y = 0).
 */
export function createGlassJarGeometry(height = 1.15, radius = 0.36): THREE.LatheGeometry {
  const r = radius;
  const h = height;
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(r * 0.85, 0.0),
    new THREE.Vector2(r * 0.96, 0.04),
    new THREE.Vector2(r, 0.14),
    new THREE.Vector2(r, h * 0.72),
    new THREE.Vector2(r * 0.94, h * 0.82),
    new THREE.Vector2(r * 0.78, h * 0.9),
    new THREE.Vector2(r * 0.78, h),
    new THREE.Vector2(r * 0.72, h),
    new THREE.Vector2(r * 0.72, h * 0.89),
    new THREE.Vector2(r * 0.92, h * 0.73),
    new THREE.Vector2(r * 0.92, 0.08),
    new THREE.Vector2(0.0, 0.07),
  ];
  const geo = new THREE.LatheGeometry(pts, 28);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Curved bowl (mangkuk samu) using LatheGeometry.
 */
export function createBowlGeometry(): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.22, 0.0),
    new THREE.Vector2(0.26, 0.04),
    new THREE.Vector2(0.36, 0.14),
    new THREE.Vector2(0.42, 0.25),
    new THREE.Vector2(0.40, 0.27),
    new THREE.Vector2(0.35, 0.25),
    new THREE.Vector2(0.28, 0.13),
    new THREE.Vector2(0.18, 0.05),
    new THREE.Vector2(0.0, 0.045),
  ];
  const geo = new THREE.LatheGeometry(pts, 28);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Curved frying pan / wok (wajan sangrai) using LatheGeometry.
 */
export function createWokGeometry(): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.28, 0.0),
    new THREE.Vector2(0.46, 0.07),
    new THREE.Vector2(0.58, 0.19),
    new THREE.Vector2(0.62, 0.24),
    new THREE.Vector2(0.59, 0.255),
    new THREE.Vector2(0.54, 0.21),
    new THREE.Vector2(0.43, 0.095),
    new THREE.Vector2(0.26, 0.03),
    new THREE.Vector2(0.0, 0.025),
  ];
  const geo = new THREE.LatheGeometry(pts, 28);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Cross-section of a patin steak (organic oval teardrop with slight belly curve).
 */
export function createPatinOuterShape(scale = 1): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(0, 0.27 * scale);
  s.bezierCurveTo(0.17 * scale, 0.26 * scale, 0.30 * scale, 0.12 * scale, 0.28 * scale, -0.05 * scale);
  s.bezierCurveTo(0.26 * scale, -0.20 * scale, 0.13 * scale, -0.30 * scale, 0, -0.29 * scale);
  s.bezierCurveTo(-0.13 * scale, -0.30 * scale, -0.26 * scale, -0.20 * scale, -0.28 * scale, -0.05 * scale);
  s.bezierCurveTo(-0.30 * scale, 0.12 * scale, -0.17 * scale, 0.26 * scale, 0, 0.27 * scale);
  return s;
}

export function createPatinSkinGeometry(thickness = 0.14): THREE.ExtrudeGeometry {
  const shape = createPatinOuterShape(1.0);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.012,
    bevelSegments: 2,
    curveSegments: 20,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, 0.015, 0);
  geo.computeVertexNormals();
  return geo;
}

export function createPatinFleshGeometry(thickness = 0.146): THREE.ExtrudeGeometry {
  const shape = createPatinOuterShape(0.89);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.008,
    bevelSegments: 2,
    curveSegments: 20,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, 0.018, 0);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Mortar (lumpang) for grinding roasted rice into samu.
 */
export function createMortarGeometry(): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.22, 0.0),
    new THREE.Vector2(0.24, 0.08),
    new THREE.Vector2(0.20, 0.14),
    new THREE.Vector2(0.26, 0.28),
    new THREE.Vector2(0.29, 0.40),
    new THREE.Vector2(0.25, 0.42),
    new THREE.Vector2(0.20, 0.36),
    new THREE.Vector2(0.14, 0.18),
    new THREE.Vector2(0.0, 0.16),
  ];
  const geo = new THREE.LatheGeometry(pts, 24);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Spiky spoilage microbe geometry — clearly distinct silhouette from smooth capsule LAB.
 */
export function createSpikyMicrobeGeometry(radius = 0.16): THREE.BufferGeometry {
  const base = new THREE.IcosahedronGeometry(radius, 1);
  const pos = base.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const dir = v.clone().normalize();
    // Create pronounced spikes on alternating vertices
    const hash = Math.abs(Math.sin(dir.x * 13.7 + dir.y * 23.1 + dir.z * 31.3));
    const spike = hash > 0.62 ? 1.55 : 0.92;
    v.copy(dir).multiplyScalar(radius * spike);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  base.computeVertexNormals();
  return base;
}

/**
 * Glucose hexagon prism (segi enam).
 */
export function createHexagonGeometry(radius = 0.11, depth = 0.05): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const x = Math.cos(a) * radius;
    const y = Math.sin(a) * radius;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 2,
  });
  geo.center();
  geo.computeVertexNormals();
  return geo;
}

/**
 * Lactic acid teardrop geometry.
 */
export function createDropGeometry(scale = 0.09): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, -1.0 * scale),
    new THREE.Vector2(0.55 * scale, -0.78 * scale),
    new THREE.Vector2(0.75 * scale, -0.25 * scale),
    new THREE.Vector2(0.55 * scale, 0.35 * scale),
    new THREE.Vector2(0.22 * scale, 0.85 * scale),
    new THREE.Vector2(0.0, 1.2 * scale),
  ];
  const geo = new THREE.LatheGeometry(pts, 14);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Organic samu grain rock geometry for micro world.
 */
export function createSamuRockGeometry(radius = 0.38): THREE.BufferGeometry {
  const geo = new THREE.DodecahedronGeometry(radius, 1);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const bump =
      0.86 +
      0.16 * Math.sin(v.x * 6.2 + v.z * 4.1) +
      0.11 * Math.cos(v.y * 5.3 - v.x * 3.7);
    v.multiplyScalar(bump);
    v.y *= 0.82;
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}
