/* ═══════════════════════════════════════════════════════
   FORTRESS FABLES — Procedural 3D Model Factory
   ═══════════════════════════════════════════════════════ */

import * as THREE from 'three';

// ── Materials ──
function glowMat(color, emissiveIntensity = 0.3) {
  return new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity,
    roughness: 0.5,
    metalness: 0.3,
  });
}

function glassMat(color) {
  return new THREE.MeshStandardMaterial({
    color,
    transparent: true,
    opacity: 0.6,
    roughness: 0.1,
    metalness: 0.8,
  });
}

// ═══════════ HERO MODELS ═══════════
export function createHeroModel(heroData) {
  const group = new THREE.Group();
  const c = heroData.color;

  // Body
  const bodyGeo = new THREE.CapsuleGeometry(0.4, 0.8, 8, 16);
  const bodyMat = glowMat(c);
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.position.y = 1.0;
  body.castShadow = true;
  group.add(body);

  // Head
  const headGeo = new THREE.SphereGeometry(0.3, 16, 16);
  const headMat = glowMat(c, 0.5);
  const head = new THREE.Mesh(headGeo, headMat);
  head.position.y = 1.9;
  head.castShadow = true;
  group.add(head);

  // Eyes (two small emissive spheres)
  const eyeGeo = new THREE.SphereGeometry(0.06, 8, 8);
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 2 });
  const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
  eyeL.position.set(-0.1, 1.95, 0.25);
  group.add(eyeL);
  const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
  eyeR.position.set(0.1, 1.95, 0.25);
  group.add(eyeR);

  // Class-specific details
  switch (heroData.id) {
    case 'tank':
      // Shield arm
      const shieldGeo = new THREE.BoxGeometry(0.6, 0.8, 0.1);
      const shield = new THREE.Mesh(shieldGeo, glowMat(0x2563eb, 0.4));
      shield.position.set(-0.7, 1.0, 0.1);
      shield.rotation.z = 0.2;
      shield.castShadow = true;
      group.add(shield);
      // Wider body
      body.scale.set(1.3, 1, 1.3);
      head.scale.set(1.1, 1.1, 1.1);
      break;

    case 'assassin':
      // Dual blades
      const bladeGeo = new THREE.BoxGeometry(0.06, 0.7, 0.02);
      const bladeMat = glowMat(0xc084fc, 0.8);
      const bladeL = new THREE.Mesh(bladeGeo, bladeMat);
      bladeL.position.set(-0.5, 0.8, 0.3);
      bladeL.rotation.z = -0.3;
      group.add(bladeL);
      const bladeR = new THREE.Mesh(bladeGeo, bladeMat);
      bladeR.position.set(0.5, 0.8, 0.3);
      bladeR.rotation.z = 0.3;
      group.add(bladeR);
      // Slimmer body
      body.scale.set(0.8, 1.1, 0.8);
      break;

    case 'mage':
      // Floating orb
      const orbGeo = new THREE.SphereGeometry(0.2, 16, 16);
      const orbMat = glassMat(0x06b6d4);
      const orb = new THREE.Mesh(orbGeo, orbMat);
      orb.position.set(0, 2.4, 0);
      orb.userData.float = true;
      group.add(orb);
      // Staff
      const staffGeo = new THREE.CylinderGeometry(0.03, 0.04, 1.8, 8);
      const staff = new THREE.Mesh(staffGeo, glowMat(0x0891b2));
      staff.position.set(0.5, 0.8, 0);
      group.add(staff);
      break;

    case 'support':
      // Halo ring
      const haloGeo = new THREE.TorusGeometry(0.4, 0.03, 8, 32);
      const haloMat = glowMat(0xfbbf24, 1.5);
      const halo = new THREE.Mesh(haloGeo, haloMat);
      halo.position.y = 2.3;
      halo.rotation.x = Math.PI / 2;
      halo.userData.rotate = true;
      group.add(halo);
      // Wings
      const wingGeo = new THREE.ConeGeometry(0.3, 0.8, 4);
      const wingMat = glassMat(0xfde68a);
      const wingL = new THREE.Mesh(wingGeo, wingMat);
      wingL.position.set(-0.5, 1.3, -0.2);
      wingL.rotation.z = -0.6;
      group.add(wingL);
      const wingR = new THREE.Mesh(wingGeo, wingMat);
      wingR.position.set(0.5, 1.3, -0.2);
      wingR.rotation.z = 0.6;
      group.add(wingR);
      break;

    case 'summoner':
      // Creature companion (small dragon)
      const dragonGroup = new THREE.Group();
      const dBody = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), glowMat(0x059669, 0.6));
      dragonGroup.add(dBody);
      const dWing1 = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.4, 3), glassMat(0x34d399));
      dWing1.position.set(-0.2, 0.1, 0);
      dWing1.rotation.z = -0.8;
      dragonGroup.add(dWing1);
      const dWing2 = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.4, 3), glassMat(0x34d399));
      dWing2.position.set(0.2, 0.1, 0);
      dWing2.rotation.z = 0.8;
      dragonGroup.add(dWing2);
      dragonGroup.position.set(0.8, 2.0, 0.3);
      dragonGroup.userData.float = true;
      group.add(dragonGroup);
      break;

    case 'architect':
      // Hammer
      const handleGeo = new THREE.CylinderGeometry(0.04, 0.04, 1.2, 8);
      const handle = new THREE.Mesh(handleGeo, glowMat(0x92400e));
      handle.position.set(0.6, 1.0, 0.2);
      handle.rotation.z = 0.4;
      group.add(handle);
      const hammerHeadGeo = new THREE.BoxGeometry(0.3, 0.2, 0.2);
      const hammerHead = new THREE.Mesh(hammerHeadGeo, glowMat(0xf97316, 0.6));
      hammerHead.position.set(0.85, 1.5, 0.2);
      group.add(hammerHead);
      // Stocky
      body.scale.set(1.2, 0.9, 1.2);
      break;
  }

  // Name tag (for scene usage)
  group.userData.heroId = heroData.id;
  group.userData.heroData = heroData;

  return group;
}

// ═══════════ FLOATING ISLAND ═══════════
export function createFloatingIsland(size = 9, cellSize = 2) {
  const group = new THREE.Group();
  const totalSize = size * cellSize;
  const half = totalSize / 2;

  // Top surface
  const topGeo = new THREE.CylinderGeometry(half + 1, half + 2, 1.5, 32);
  const topMat = new THREE.MeshStandardMaterial({
    color: 0x2d3748,
    roughness: 0.8,
    metalness: 0.1,
  });
  const top = new THREE.Mesh(topGeo, topMat);
  top.position.y = -0.75;
  top.receiveShadow = true;
  group.add(top);

  // Bottom rocks (inverted cone)
  const bottomGeo = new THREE.ConeGeometry(half, 6, 16);
  const bottomMat = new THREE.MeshStandardMaterial({
    color: 0x1a202c,
    roughness: 0.9,
    metalness: 0.05,
  });
  const bottom = new THREE.Mesh(bottomGeo, bottomMat);
  bottom.position.y = -4.5;
  bottom.rotation.x = Math.PI;
  group.add(bottom);

  // Decorative floating rocks
  for (let i = 0; i < 8; i++) {
    const rockGeo = new THREE.DodecahedronGeometry(Math.random() * 0.5 + 0.3, 0);
    const rockMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color().setHSL(0.6, 0.1, 0.15 + Math.random() * 0.1),
      roughness: 0.9,
    });
    const rock = new THREE.Mesh(rockGeo, rockMat);
    const angle = (i / 8) * Math.PI * 2;
    const dist = half + 2 + Math.random() * 3;
    rock.position.set(
      Math.cos(angle) * dist,
      -2 - Math.random() * 4,
      Math.sin(angle) * dist
    );
    rock.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
    rock.userData.float = true;
    rock.userData.floatSpeed = 0.5 + Math.random() * 0.5;
    rock.userData.floatOffset = Math.random() * Math.PI * 2;
    group.add(rock);
  }

  // Grid overlay (build grid lines)
  const gridGroup = new THREE.Group();
  const lineMat = new THREE.LineBasicMaterial({ color: 0x8b5cf6, transparent: true, opacity: 0.2 });

  for (let i = 0; i <= size; i++) {
    const pos = i * cellSize - half;
    // Horizontal lines
    const hPoints = [new THREE.Vector3(-half, 0.01, pos), new THREE.Vector3(half, 0.01, pos)];
    const hGeo = new THREE.BufferGeometry().setFromPoints(hPoints);
    gridGroup.add(new THREE.Line(hGeo, lineMat));
    // Vertical lines
    const vPoints = [new THREE.Vector3(pos, 0.01, -half), new THREE.Vector3(pos, 0.01, half)];
    const vGeo = new THREE.BufferGeometry().setFromPoints(vPoints);
    gridGroup.add(new THREE.Line(vGeo, lineMat));
  }
  group.add(gridGroup);
  group.userData.gridOverlay = gridGroup;

  return group;
}

// ═══════════ FORTRESS BLOCKS ═══════════
export function createWallBlock() {
  const group = new THREE.Group();
  const geo = new THREE.BoxGeometry(1.8, 2.0, 1.8);
  const mat = new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.7, metalness: 0.2 });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = 1.0;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);

  // Battlements on top
  for (let i = 0; i < 4; i++) {
    const bGeo = new THREE.BoxGeometry(0.5, 0.5, 0.5);
    const b = new THREE.Mesh(bGeo, mat);
    const angle = (i / 4) * Math.PI * 2;
    b.position.set(Math.cos(angle) * 0.65, 2.25, Math.sin(angle) * 0.65);
    b.castShadow = true;
    group.add(b);
  }

  return group;
}

export function createTurretBlock() {
  const group = new THREE.Group();

  // Base
  const baseGeo = new THREE.CylinderGeometry(0.7, 0.9, 1.5, 8);
  const baseMat = new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.6, metalness: 0.3 });
  const base = new THREE.Mesh(baseGeo, baseMat);
  base.position.y = 0.75;
  base.castShadow = true;
  group.add(base);

  // Turret top
  const topGeo = new THREE.SphereGeometry(0.5, 16, 16);
  const topMat = glowMat(0xef4444, 0.4);
  const top = new THREE.Mesh(topGeo, topMat);
  top.position.y = 1.8;
  top.castShadow = true;
  group.add(top);

  // Barrel
  const barrelGeo = new THREE.CylinderGeometry(0.08, 0.08, 1.0, 8);
  const barrelMat = new THREE.MeshStandardMaterial({ color: 0x374151, metalness: 0.8 });
  const barrel = new THREE.Mesh(barrelGeo, barrelMat);
  barrel.position.set(0, 1.8, 0.6);
  barrel.rotation.x = Math.PI / 2;
  group.add(barrel);

  group.userData.turretHead = top;
  return group;
}

export function createTrapBlock() {
  const group = new THREE.Group();

  // Base plate
  const plateGeo = new THREE.CylinderGeometry(0.8, 0.8, 0.1, 6);
  const plateMat = glowMat(0xfbbf24, 0.3);
  const plate = new THREE.Mesh(plateGeo, plateMat);
  plate.position.y = 0.05;
  group.add(plate);

  // Spikes
  for (let i = 0; i < 6; i++) {
    const spikeGeo = new THREE.ConeGeometry(0.1, 0.6, 4);
    const spikeMat = glowMat(0xf59e0b, 0.6);
    const spike = new THREE.Mesh(spikeGeo, spikeMat);
    const angle = (i / 6) * Math.PI * 2;
    spike.position.set(Math.cos(angle) * 0.4, 0.35, Math.sin(angle) * 0.4);
    spike.castShadow = true;
    group.add(spike);
  }

  // Center spike
  const centerSpike = new THREE.Mesh(
    new THREE.ConeGeometry(0.12, 0.8, 4),
    glowMat(0xf59e0b, 0.8)
  );
  centerSpike.position.y = 0.45;
  group.add(centerSpike);

  return group;
}

export function createGuardianCreature() {
  const group = new THREE.Group();

  // Body
  const bodyGeo = new THREE.SphereGeometry(0.5, 12, 12);
  const bodyMat = glowMat(0x10b981, 0.5);
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.position.y = 0.8;
  body.scale.set(1, 0.8, 1.2);
  body.castShadow = true;
  group.add(body);

  // Head
  const headGeo = new THREE.SphereGeometry(0.25, 8, 8);
  const head = new THREE.Mesh(headGeo, glowMat(0x059669, 0.6));
  head.position.set(0, 1.2, 0.3);
  group.add(head);

  // Eyes
  const eyeGeo = new THREE.SphereGeometry(0.06, 6, 6);
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0xff0000, emissive: 0xff0000, emissiveIntensity: 2 });
  const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
  eyeL.position.set(-0.1, 1.28, 0.5);
  group.add(eyeL);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.1;
  group.add(eyeR);

  // Tail
  const tailGeo = new THREE.ConeGeometry(0.1, 0.6, 6);
  const tail = new THREE.Mesh(tailGeo, glowMat(0x10b981, 0.4));
  tail.position.set(0, 0.6, -0.6);
  tail.rotation.x = 0.8;
  group.add(tail);

  // Legs
  const legGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.4, 6);
  const legMat = glowMat(0x059669);
  for (let i = 0; i < 4; i++) {
    const leg = new THREE.Mesh(legGeo, legMat);
    const xOff = i < 2 ? -0.25 : 0.25;
    const zOff = i % 2 === 0 ? 0.2 : -0.2;
    leg.position.set(xOff, 0.4, zOff);
    group.add(leg);
  }

  group.userData.float = true;
  return group;
}

export function createCoreBlock() {
  const group = new THREE.Group();

  // Central crystal
  const coreGeo = new THREE.OctahedronGeometry(0.6, 0);
  const coreMat = glassMat(0x8b5cf6);
  coreMat.emissive = new THREE.Color(0x8b5cf6);
  coreMat.emissiveIntensity = 1.0;
  const core = new THREE.Mesh(coreGeo, coreMat);
  core.position.y = 1.2;
  core.userData.rotate = true;
  core.castShadow = true;
  group.add(core);

  // Base pedestal
  const pedestalGeo = new THREE.CylinderGeometry(0.5, 0.7, 0.6, 8);
  const pedestalMat = new THREE.MeshStandardMaterial({ color: 0x4c1d95, roughness: 0.4, metalness: 0.6 });
  const pedestal = new THREE.Mesh(pedestalGeo, pedestalMat);
  pedestal.position.y = 0.3;
  pedestal.castShadow = true;
  group.add(pedestal);

  // Floating ring
  const ringGeo = new THREE.TorusGeometry(0.9, 0.04, 8, 32);
  const ringMat = glowMat(0xa78bfa, 1.0);
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.position.y = 1.2;
  ring.rotation.x = Math.PI / 2;
  ring.userData.rotate = true;
  group.add(ring);

  // Point light for glow
  const glow = new THREE.PointLight(0x8b5cf6, 2, 6);
  glow.position.y = 1.2;
  group.add(glow);

  return group;
}

// ═══════════ BRIDGE ═══════════
export function createBridge(length = 10) {
  const group = new THREE.Group();

  const plankGeo = new THREE.BoxGeometry(2, 0.2, 0.8);
  const plankMat = new THREE.MeshStandardMaterial({ color: 0x44403c, roughness: 0.9 });

  const count = Math.floor(length / 1);
  for (let i = 0; i < count; i++) {
    const plank = new THREE.Mesh(plankGeo, plankMat);
    plank.position.z = i * 1 - (count * 0.5);
    plank.receiveShadow = true;
    group.add(plank);
  }

  // Rails
  const railGeo = new THREE.CylinderGeometry(0.04, 0.04, length, 8);
  const railMat = new THREE.MeshStandardMaterial({ color: 0x78716c, metalness: 0.5 });
  const railL = new THREE.Mesh(railGeo, railMat);
  railL.position.set(-0.9, 0.5, 0);
  railL.rotation.x = Math.PI / 2;
  group.add(railL);
  const railR = railL.clone();
  railR.position.x = 0.9;
  group.add(railR);

  return group;
}

// ═══════════ GHOST (Preview) BLOCK ═══════════
export function createGhostBlock(type) {
  let geo;
  switch (type) {
    case 'wall':
      geo = new THREE.BoxGeometry(1.8, 2.0, 1.8);
      break;
    case 'turret':
      geo = new THREE.CylinderGeometry(0.7, 0.9, 2.0, 8);
      break;
    case 'trap':
      geo = new THREE.CylinderGeometry(0.8, 0.8, 0.5, 6);
      break;
    case 'guardian':
      geo = new THREE.SphereGeometry(0.5, 12, 12);
      break;
    default:
      geo = new THREE.BoxGeometry(1.8, 2.0, 1.8);
  }
  const mat = new THREE.MeshStandardMaterial({
    color: 0x8b5cf6,
    transparent: true,
    opacity: 0.3,
    emissive: 0x8b5cf6,
    emissiveIntensity: 0.5,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = type === 'trap' ? 0.25 : 1.0;
  return mesh;
}

// ═══════════ PROJECTILE ═══════════
export function createProjectile(color = 0x8b5cf6) {
  const geo = new THREE.SphereGeometry(0.12, 8, 8);
  const mat = glowMat(color, 2.0);
  const mesh = new THREE.Mesh(geo, mat);

  // Trail light
  const light = new THREE.PointLight(color, 1, 4);
  mesh.add(light);

  return mesh;
}

// ═══════════ PARTICLES ═══════════
export function createParticleSystem(count = 60, color = 0x8b5cf6, spread = 30) {
  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);

  for (let i = 0; i < count * 3; i += 3) {
    positions[i]     = (Math.random() - 0.5) * spread;
    positions[i + 1] = Math.random() * 20 - 5;
    positions[i + 2] = (Math.random() - 0.5) * spread;
  }

  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const mat = new THREE.PointsMaterial({
    color,
    size: 0.15,
    transparent: true,
    opacity: 0.5,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  return new THREE.Points(geo, mat);
}

// ═══════════ SKYBOX ═══════════
export function createSkybox() {
  const geo = new THREE.SphereGeometry(200, 32, 32);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: {
      uTime: { value: 0 },
      uColor1: { value: new THREE.Color(0x06060f) },
      uColor2: { value: new THREE.Color(0x1a103a) },
      uColor3: { value: new THREE.Color(0x0a1628) },
    },
    vertexShader: `
      varying vec3 vWorldPosition;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPosition = worldPos.xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uColor1;
      uniform vec3 uColor2;
      uniform vec3 uColor3;
      uniform float uTime;
      varying vec3 vWorldPosition;
      void main() {
        float h = normalize(vWorldPosition).y;
        vec3 col = mix(uColor1, uColor2, smoothstep(-0.2, 0.3, h));
        col = mix(col, uColor3, smoothstep(0.3, 0.8, h));
        // Subtle star twinkle
        float star = step(0.998, fract(sin(dot(vWorldPosition.xz * 0.1, vec2(12.9898, 78.233))) * 43758.5453));
        col += star * 0.8;
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
  return new THREE.Mesh(geo, mat);
}

// ═══════════ EXPLOSION FX ═══════════
export function createExplosion(position, scene, color = 0xf59e0b) {
  const count = 20;
  const particles = [];

  for (let i = 0; i < count; i++) {
    const geo = new THREE.SphereGeometry(0.08, 6, 6);
    const mat = glowMat(color, 2.0);
    const p = new THREE.Mesh(geo, mat);
    p.position.copy(position);
    p.userData.velocity = new THREE.Vector3(
      (Math.random() - 0.5) * 0.3,
      Math.random() * 0.3,
      (Math.random() - 0.5) * 0.3
    );
    p.userData.life = 1.0;
    scene.add(p);
    particles.push(p);
  }

  return particles;
}
