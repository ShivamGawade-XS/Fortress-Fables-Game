/* ═══════════════════════════════════════════════════════
   FORTRESS FABLES — Main Game Engine
   ═══════════════════════════════════════════════════════ */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { HEROES, BLOCKS, GRID_SIZE, CELL_SIZE, BUILD_TIME, MATCH_TIME, ARENA_REALMS } from './data.js';
import {
  createHeroModel, createFloatingIsland, createWallBlock, createTurretBlock,
  createTrapBlock, createGuardianCreature, createCoreBlock, createGhostBlock,
  createProjectile, createParticleSystem, createSkybox, createExplosion, createBridge
} from './models.js';
import { SoundManager } from './audio.js';

// ═══════════ GAME STATES ═══════════
const State = { TITLE: 0, MODES: 1, HERO_SELECT: 2, BUILD: 3, BATTLE: 4, RESULT: 5 };

class FortressFablesGame {
  constructor() {
    // ── Renderer ──
    this.canvas = document.getElementById('game-canvas');
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, alpha: false });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.2;

    // ── Scene ──
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x06060f, 0.012);

    // ── Camera ──
    this.camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 500);
    this.camera.position.set(0, 12, 20);
    this.camera.lookAt(0, 0, 0);

    // ── Controls ──
    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.minDistance = 8;
    this.controls.maxDistance = 40;
    this.controls.maxPolarAngle = Math.PI / 2.1;
    this.controls.target.set(0, 0, 0);
    this.controls.enabled = false;

    // ── Lighting ──
    this.setupLighting();

    // ── State ──
    this.state = State.TITLE;
    this.selectedHero = null;
    this.selectedBuildType = 'wall';
    this.fortressBlocks = []; // { gridX, gridZ, type, mesh }
    this.enemyFortressBlocks = [];
    this.clock = new THREE.Clock();
    this.buildTimer = BUILD_TIME;
    this.matchTimer = MATCH_TIME;
    this.buildTimerActive = false;
    this.matchTimerActive = false;

    // Player / Enemy
    this.playerModel = null;
    this.enemyModel = null;
    this.playerHP = 100;
    this.playerMaxHP = 100;
    this.playerMana = 100;
    this.enemyHP = 100;
    this.enemyMaxHP = 100;
    this.enemyMana = 100;
    this.playerPos = new THREE.Vector3(0, 0, 6);
    this.enemyPos = new THREE.Vector3(0, 0, -6);
    this.playerVelocity = new THREE.Vector3();
    this.playerSpeed = 8;
    this.enemyHero = null;

    // Combat
    this.projectiles = [];
    this.explosions = [];
    this.abilityCooldowns = [0, 0, 0, 0];
    this.damageDealt = 0;
    this.abilitiesUsed = 0;
    this.keys = {};

    // Dash
    this.dashCooldown = 0;
    this.dashDuration = 0;
    this.dashDir = new THREE.Vector3();
    this.isDashing = false;

    // Combo
    this.combo = 0;
    this.maxCombo = 0;
    this.comboTimer = 0;

    // Power Surge
    this.powerSurgeTimer = 0;
    this.activeSurge = null;
    this.surgeMultiplier = 1;

    // Audio
    this.sound = new SoundManager();

    // Build
    this.ghostBlock = null;
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();
    this.groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

    // 3D Objects
    this.island = null;
    this.enemyIsland = null;
    this.bridge = null;
    this.particles = null;
    this.titleHeroes = [];
    this.skybox = null;

    // Reality Shift
    this.currentRealm = 'normal';
    this.realmShiftTimer = 0;

    // ── Screens ──
    this.screens = {
      title: document.getElementById('title-screen'),
      modes: document.getElementById('modes-screen'),
      heroSelect: document.getElementById('hero-select'),
      build: document.getElementById('build-phase'),
      battle: document.getElementById('battle-hud'),
      result: document.getElementById('result-screen'),
    };

    // ── Minimap ──
    this.minimapCanvas = document.getElementById('minimap-canvas');
    this.minimapCtx = this.minimapCanvas ? this.minimapCanvas.getContext('2d') : null;

    // ── Init ──
    this.bindEvents();
    this.createTitleScene();
    this.animate();
  }

  // ═══════════ LIGHTING ═══════════
  setupLighting() {
    // Ambient
    this.ambientLight = new THREE.AmbientLight(0x2a1a4a, 0.6);
    this.scene.add(this.ambientLight);

    // Directional (sun)
    this.dirLight = new THREE.DirectionalLight(0x8b7bd4, 1.2);
    this.dirLight.position.set(10, 20, 10);
    this.dirLight.castShadow = true;
    this.dirLight.shadow.mapSize.width = 2048;
    this.dirLight.shadow.mapSize.height = 2048;
    this.dirLight.shadow.camera.near = 0.5;
    this.dirLight.shadow.camera.far = 50;
    this.dirLight.shadow.camera.left = -20;
    this.dirLight.shadow.camera.right = 20;
    this.dirLight.shadow.camera.top = 20;
    this.dirLight.shadow.camera.bottom = -20;
    this.scene.add(this.dirLight);

    // Accent lights
    const accentLight1 = new THREE.PointLight(0x8b5cf6, 1, 30);
    accentLight1.position.set(-10, 5, -10);
    this.scene.add(accentLight1);

    const accentLight2 = new THREE.PointLight(0x06b6d4, 0.8, 30);
    accentLight2.position.set(10, 5, 10);
    this.scene.add(accentLight2);
  }

  // ═══════════ EVENTS ═══════════
  bindEvents() {
    window.addEventListener('resize', () => this.onResize());

    // Sound toggle
    document.getElementById('btn-sound').addEventListener('click', () => {
      this.sound.init();
      const on = this.sound.toggle();
      document.getElementById('btn-sound').textContent = on ? '🔊' : '🔇';
      document.getElementById('btn-sound').classList.toggle('muted', !on);
    });

    // Title
    document.getElementById('btn-play').addEventListener('click', () => { this.sound.init(); this.sound.playClick(); this.switchState(State.HERO_SELECT); });
    document.getElementById('btn-modes').addEventListener('click', () => { this.sound.init(); this.sound.playClick(); this.switchState(State.MODES); });

    // Modes
    document.getElementById('btn-back-modes').addEventListener('click', () => this.switchState(State.TITLE));
    document.querySelectorAll('.mode-card').forEach(card => {
      card.addEventListener('click', () => this.switchState(State.HERO_SELECT));
    });

    // Hero Select
    document.getElementById('btn-back-hero').addEventListener('click', () => this.switchState(State.TITLE));
    document.getElementById('btn-lock-hero').addEventListener('click', () => {
      if (this.selectedHero) this.switchState(State.BUILD);
    });

    // Build
    document.querySelectorAll('.build-item').forEach(item => {
      item.addEventListener('click', () => {
        document.querySelectorAll('.build-item').forEach(i => i.classList.remove('active'));
        item.classList.add('active');
        this.selectedBuildType = item.dataset.type;
        this.updateGhostBlock();
      });
    });
    document.getElementById('btn-auto-build').addEventListener('click', () => this.autoBuild());
    document.getElementById('btn-clear-build').addEventListener('click', () => this.clearBuild());
    document.getElementById('btn-ready').addEventListener('click', () => this.switchState(State.BATTLE));

    // Battle ability slots
    document.querySelectorAll('.ability-slot').forEach((slot, i) => {
      slot.addEventListener('click', () => this.useAbility(i));
    });

    // Result
    document.getElementById('btn-play-again').addEventListener('click', () => this.switchState(State.HERO_SELECT));
    document.getElementById('btn-main-menu').addEventListener('click', () => this.switchState(State.TITLE));

    // Mouse
    this.canvas.addEventListener('mousemove', (e) => this.onMouseMove(e));
    this.canvas.addEventListener('click', (e) => this.onCanvasClick(e));
    this.canvas.addEventListener('contextmenu', (e) => { e.preventDefault(); this.onRightClick(e); });

    // Keyboard
    window.addEventListener('keydown', (e) => {
      this.keys[e.key.toLowerCase()] = true;
      if (this.state === State.BATTLE) {
        if (e.key === 'q' || e.key === 'Q') this.useAbility(0);
        if (e.key === 'w' || e.key === 'W') { if (!this.keys['shift']) this.useAbility(1); }
        if (e.key === 'e' || e.key === 'E') this.useAbility(2);
        if (e.key === 'r' || e.key === 'R') this.useAbility(3);
        if (e.key === ' ') this.playerAttack();
        if (e.key === 'Shift') this.performDash();
      }
    });
    window.addEventListener('keyup', (e) => { this.keys[e.key.toLowerCase()] = false; });
  }

  onResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  // ═══════════ STATE MACHINE ═══════════
  switchState(newState) {
    // Hide all screens
    Object.values(this.screens).forEach(s => s.classList.remove('active'));

    // Clean previous state
    this.cleanScene();

    this.state = newState;

    switch (newState) {
      case State.TITLE:
        this.screens.title.classList.add('active');
        this.controls.enabled = false;
        this.createTitleScene();
        break;

      case State.MODES:
        this.screens.modes.classList.add('active');
        this.controls.enabled = false;
        this.createTitleScene();
        break;

      case State.HERO_SELECT:
        this.screens.heroSelect.classList.add('active');
        this.controls.enabled = false;
        this.selectedHero = null;
        document.getElementById('btn-lock-hero').disabled = true;
        this.populateHeroGrid();
        this.createHeroSelectScene();
        break;

      case State.BUILD:
        this.screens.build.classList.add('active');
        this.controls.enabled = true;
        this.controls.target.set(0, 0, 0);
        this.buildTimer = BUILD_TIME;
        this.buildTimerActive = true;
        this.fortressBlocks = [];
        this.createBuildScene();
        break;

      case State.BATTLE:
        this.screens.battle.classList.add('active');
        this.controls.enabled = true;
        this.buildTimerActive = false;
        this.matchTimer = MATCH_TIME;
        this.matchTimerActive = true;
        this.damageDealt = 0;
        this.abilitiesUsed = 0;
        this.abilityCooldowns = [0, 0, 0, 0];
        this.createBattleScene();
        break;

      case State.RESULT:
        this.screens.result.classList.add('active');
        this.controls.enabled = false;
        this.matchTimerActive = false;
        break;
    }
  }

  cleanScene() {
    // Remove all objects except lights
    const toRemove = [];
    this.scene.traverse(child => {
      if (child !== this.scene && !(child instanceof THREE.Light)) {
        toRemove.push(child);
      }
    });
    toRemove.forEach(obj => {
      if (obj.parent === this.scene) this.scene.remove(obj);
    });

    this.titleHeroes = [];
    this.projectiles = [];
    this.explosions = [];
    this.island = null;
    this.enemyIsland = null;
    this.bridge = null;
    this.ghostBlock = null;
    this.playerModel = null;
    this.enemyModel = null;
    this.particles = null;
  }

  // ═══════════ TITLE SCENE ═══════════
  createTitleScene() {
    // Skybox
    this.skybox = createSkybox();
    this.scene.add(this.skybox);

    // Floating fortress
    const island = createFloatingIsland(5, 2);
    island.scale.set(0.6, 0.6, 0.6);
    island.position.y = -2;
    this.scene.add(island);
    this.island = island;

    // Core on island
    const core = createCoreBlock();
    core.scale.set(1.2, 1.2, 1.2);
    island.add(core);

    // Some walls
    const positions = [[-2, 0, -2], [2, 0, -2], [-2, 0, 2], [2, 0, 2]];
    positions.forEach(pos => {
      const wall = createWallBlock();
      wall.scale.set(0.6, 0.6, 0.6);
      wall.position.set(...pos);
      island.add(wall);
    });

    // Floating hero previews
    const heroPositions = [
      { x: -8, y: 1, z: -3, hero: HEROES[0] },
      { x: 8, y: 2, z: -5, hero: HEROES[1] },
      { x: -6, y: 0, z: 5, hero: HEROES[2] },
    ];
    heroPositions.forEach(hp => {
      const model = createHeroModel(hp.hero);
      model.position.set(hp.x, hp.y, hp.z);
      model.scale.set(0.8, 0.8, 0.8);
      model.userData.float = true;
      model.userData.floatOffset = Math.random() * Math.PI * 2;
      this.scene.add(model);
      this.titleHeroes.push(model);
    });

    // Particles
    this.particles = createParticleSystem(100, 0x8b5cf6, 40);
    this.scene.add(this.particles);

    // Camera
    this.camera.position.set(0, 8, 18);
    this.camera.lookAt(0, 0, 0);
  }

  // ═══════════ HERO SELECT SCENE ═══════════
  createHeroSelectScene() {
    this.skybox = createSkybox();
    this.scene.add(this.skybox);

    this.particles = createParticleSystem(60, 0x8b5cf6, 30);
    this.scene.add(this.particles);

    // Platform for hero preview
    const platformGeo = new THREE.CylinderGeometry(2, 2.5, 0.3, 32);
    const platformMat = new THREE.MeshStandardMaterial({ color: 0x1e1b4b, metalness: 0.5, roughness: 0.3 });
    const platform = new THREE.Mesh(platformGeo, platformMat);
    platform.receiveShadow = true;
    this.scene.add(platform);

    this.camera.position.set(0, 3, 6);
    this.camera.lookAt(0, 1, 0);
  }

  populateHeroGrid() {
    const grid = document.getElementById('hero-grid');
    grid.innerHTML = '';

    HEROES.forEach(hero => {
      const card = document.createElement('div');
      card.className = 'hero-card';
      card.dataset.heroId = hero.id;
      card.innerHTML = `
        <span class="hero-card-icon">${hero.icon}</span>
        <div class="hero-card-name">${hero.name}</div>
        <div class="hero-card-class">${hero.class}</div>
      `;
      card.addEventListener('click', () => this.selectHero(hero));
      grid.appendChild(card);
    });
  }

  selectHero(hero) {
    this.selectedHero = hero;

    // Update cards
    document.querySelectorAll('.hero-card').forEach(c => c.classList.remove('selected'));
    document.querySelector(`[data-hero-id="${hero.id}"]`).classList.add('selected');
    document.getElementById('btn-lock-hero').disabled = false;

    // Update detail panel
    const panel = document.getElementById('hero-detail');
    const statColors = { hp: '#10b981', attack: '#ef4444', defense: '#3b82f6', speed: '#f59e0b' };
    panel.innerHTML = `
      <div class="hero-detail-header">
        <span class="hero-detail-icon">${hero.icon}</span>
        <h3 class="hero-detail-name">${hero.name}</h3>
        <div class="hero-detail-class">${hero.class}</div>
      </div>
      <p class="hero-detail-desc">${hero.description}</p>
      <div class="hero-stats">
        ${Object.entries(hero.stats).map(([key, val]) => `
          <div class="stat-bar-item">
            <span class="stat-bar-label">${key.toUpperCase()}</span>
            <div class="stat-bar-track">
              <div class="stat-bar-fill" style="width: ${val}%; background: ${statColors[key] || '#8b5cf6'}"></div>
            </div>
          </div>
        `).join('')}
      </div>
      <div class="hero-abilities-title">ABILITIES</div>
      ${hero.abilities.map(a => `
        <div class="hero-ability-item">
          <span class="hero-ability-key">${a.key}</span>
          <div class="hero-ability-info">
            <div class="hero-ability-name">${a.name}</div>
            <div class="hero-ability-desc">${a.desc} (${a.cooldown}s CD)</div>
          </div>
        </div>
      `).join('')}
    `;

    // 3D preview
    this.titleHeroes.forEach(h => this.scene.remove(h));
    this.titleHeroes = [];

    const model = createHeroModel(hero);
    model.position.y = 0.15;
    model.scale.set(1.2, 1.2, 1.2);
    this.scene.add(model);
    this.titleHeroes.push(model);
  }

  // ═══════════ BUILD SCENE ═══════════
  createBuildScene() {
    this.skybox = createSkybox();
    this.scene.add(this.skybox);

    // Player island
    this.island = createFloatingIsland(GRID_SIZE, CELL_SIZE);
    this.scene.add(this.island);

    // Place core at center
    this.placeBlock(Math.floor(GRID_SIZE / 2), Math.floor(GRID_SIZE / 2), 'core');

    // Ghost preview block
    this.updateGhostBlock();

    // Particles
    this.particles = createParticleSystem(40, 0x8b5cf6, 25);
    this.scene.add(this.particles);

    // Camera
    this.camera.position.set(0, 20, 15);
    this.controls.target.set(0, 0, 0);
  }

  updateGhostBlock() {
    if (this.ghostBlock) {
      this.scene.remove(this.ghostBlock);
    }
    this.ghostBlock = createGhostBlock(this.selectedBuildType);
    this.ghostBlock.visible = false;
    this.scene.add(this.ghostBlock);
  }

  gridToWorld(gx, gz) {
    const half = (GRID_SIZE * CELL_SIZE) / 2;
    return new THREE.Vector3(
      gx * CELL_SIZE - half + CELL_SIZE / 2,
      0,
      gz * CELL_SIZE - half + CELL_SIZE / 2
    );
  }

  worldToGrid(worldX, worldZ) {
    const half = (GRID_SIZE * CELL_SIZE) / 2;
    return {
      gx: Math.floor((worldX + half) / CELL_SIZE),
      gz: Math.floor((worldZ + half) / CELL_SIZE),
    };
  }

  isGridOccupied(gx, gz) {
    return this.fortressBlocks.some(b => b.gridX === gx && b.gridZ === gz);
  }

  placeBlock(gx, gz, type) {
    if (gx < 0 || gx >= GRID_SIZE || gz < 0 || gz >= GRID_SIZE) return;
    if (this.isGridOccupied(gx, gz)) return;

    let mesh;
    switch (type) {
      case 'wall': mesh = createWallBlock(); break;
      case 'turret': mesh = createTurretBlock(); break;
      case 'trap': mesh = createTrapBlock(); break;
      case 'guardian': mesh = createGuardianCreature(); break;
      case 'core': mesh = createCoreBlock(); break;
      default: mesh = createWallBlock();
    }

    const worldPos = this.gridToWorld(gx, gz);
    mesh.position.copy(worldPos);
    this.scene.add(mesh);

    const blockData = { gridX: gx, gridZ: gz, type, mesh, hp: BLOCKS[type]?.hp || 100 };
    this.fortressBlocks.push(blockData);
    this.sound.playPlace();
  }

  removeBlock(gx, gz) {
    const idx = this.fortressBlocks.findIndex(b => b.gridX === gx && b.gridZ === gz && b.type !== 'core');
    if (idx >= 0) {
      this.scene.remove(this.fortressBlocks[idx].mesh);
      this.fortressBlocks.splice(idx, 1);
      this.sound.playRemove();
    }
  }

  autoBuild() {
    this.clearBuild();
    // Place core at center
    const center = Math.floor(GRID_SIZE / 2);
    this.placeBlock(center, center, 'core');

    // Auto layout: walls around core, turrets at corners, traps at entrances, guardian nearby
    const layout = [
      // Inner ring walls
      [center - 1, center - 1, 'wall'], [center, center - 1, 'wall'], [center + 1, center - 1, 'wall'],
      [center - 1, center, 'wall'], [center + 1, center, 'wall'],
      [center - 1, center + 1, 'wall'], [center, center + 1, 'wall'], [center + 1, center + 1, 'wall'],
      // Turrets at corners
      [center - 3, center - 3, 'turret'], [center + 3, center - 3, 'turret'],
      [center - 3, center + 3, 'turret'], [center + 3, center + 3, 'turret'],
      // Traps at approaches
      [center, center - 3, 'trap'], [center, center + 3, 'trap'],
      [center - 3, center, 'trap'], [center + 3, center, 'trap'],
      // Guardians
      [center - 2, center, 'guardian'], [center + 2, center, 'guardian'],
    ];

    layout.forEach(([gx, gz, type]) => {
      if (!this.isGridOccupied(gx, gz)) {
        this.placeBlock(gx, gz, type);
      }
    });
  }

  clearBuild() {
    this.fortressBlocks.forEach(b => this.scene.remove(b.mesh));
    this.fortressBlocks = [];
    // Re-add core
    const center = Math.floor(GRID_SIZE / 2);
    this.placeBlock(center, center, 'core');
  }

  // ═══════════ BATTLE SCENE ═══════════
  createBattleScene() {
    this.skybox = createSkybox();
    this.scene.add(this.skybox);

    // Player island (keep existing blocks)
    this.island = createFloatingIsland(GRID_SIZE, CELL_SIZE);
    this.island.position.set(0, 0, 8);
    this.scene.add(this.island);

    // Re-create fortress blocks on player island
    const savedBlocks = [...this.fortressBlocks];
    this.fortressBlocks = [];
    savedBlocks.forEach(b => {
      let mesh;
      switch (b.type) {
        case 'wall': mesh = createWallBlock(); break;
        case 'turret': mesh = createTurretBlock(); break;
        case 'trap': mesh = createTrapBlock(); break;
        case 'guardian': mesh = createGuardianCreature(); break;
        case 'core': mesh = createCoreBlock(); break;
        default: mesh = createWallBlock();
      }
      const worldPos = this.gridToWorld(b.gridX, b.gridZ);
      mesh.position.set(worldPos.x + 0, worldPos.y, worldPos.z + 8);
      this.scene.add(mesh);
      this.fortressBlocks.push({ ...b, mesh });
    });

    // Enemy island
    this.enemyIsland = createFloatingIsland(GRID_SIZE, CELL_SIZE);
    this.enemyIsland.position.set(0, 0, -8);
    this.scene.add(this.enemyIsland);

    // Enemy auto-build
    this.enemyFortressBlocks = [];
    this.autoEnemyBuild();

    // Bridge
    this.bridge = createBridge(14);
    this.bridge.position.set(0, 0, 0);
    this.scene.add(this.bridge);

    // Pick random enemy hero
    const availableEnemies = HEROES.filter(h => h.id !== this.selectedHero.id);
    this.enemyHero = availableEnemies[Math.floor(Math.random() * availableEnemies.length)];

    // Player model
    this.playerModel = createHeroModel(this.selectedHero);
    this.playerPos.set(0, 0.15, 12);
    this.playerModel.position.copy(this.playerPos);
    this.scene.add(this.playerModel);

    this.playerHP = this.selectedHero.stats.hp;
    this.playerMaxHP = this.selectedHero.stats.hp;
    this.playerMana = 100;
    this.playerSpeed = 3 + (this.selectedHero.stats.speed / 20);

    // Enemy model
    this.enemyModel = createHeroModel(this.enemyHero);
    this.enemyPos.set(0, 0.15, -12);
    this.enemyModel.position.copy(this.enemyPos);
    this.scene.add(this.enemyModel);

    this.enemyHP = this.enemyHero.stats.hp;
    this.enemyMaxHP = this.enemyHero.stats.hp;

    // HUD
    document.getElementById('hud-player-name').textContent = this.selectedHero.name;
    document.getElementById('hud-enemy-name').textContent = this.enemyHero.name;
    document.getElementById('hud-player-portrait').textContent = this.selectedHero.icon;
    document.getElementById('hud-enemy-portrait').textContent = this.enemyHero.icon;

    // Ability icons
    this.selectedHero.abilities.forEach((a, i) => {
      const slot = document.getElementById(`ability-${i + 1}`);
      if (slot) {
        slot.querySelector('.ability-icon').textContent = ['⚡', '🔥', '🛡', '💀'][i];
        slot.querySelector('.ability-key').textContent = a.key;
      }
    });

    // Particles
    this.particles = createParticleSystem(80, 0x8b5cf6, 40);
    this.scene.add(this.particles);

    // Camera for battle
    this.camera.position.set(0, 18, 25);
    this.controls.target.set(0, 0, 0);

    // Reality shift timer
    this.realmShiftTimer = 30 + Math.random() * 30;
    this.currentRealm = 'normal';
  }

  autoEnemyBuild() {
    const center = Math.floor(GRID_SIZE / 2);
    const layout = [
      [center, center, 'core'],
      [center - 1, center - 1, 'wall'], [center, center - 1, 'wall'], [center + 1, center - 1, 'wall'],
      [center - 1, center, 'wall'], [center + 1, center, 'wall'],
      [center - 1, center + 1, 'wall'], [center + 1, center + 1, 'wall'],
      [center - 2, center - 2, 'turret'], [center + 2, center - 2, 'turret'],
      [center - 2, center + 2, 'turret'], [center + 2, center + 2, 'turret'],
      [center, center + 2, 'trap'], [center, center - 2, 'trap'],
      [center - 2, center, 'guardian'], [center + 2, center, 'guardian'],
    ];

    layout.forEach(([gx, gz, type]) => {
      let mesh;
      switch (type) {
        case 'wall': mesh = createWallBlock(); break;
        case 'turret': mesh = createTurretBlock(); break;
        case 'trap': mesh = createTrapBlock(); break;
        case 'guardian': mesh = createGuardianCreature(); break;
        case 'core': mesh = createCoreBlock(); break;
        default: mesh = createWallBlock();
      }
      const worldPos = this.gridToWorld(gx, gz);
      mesh.position.set(worldPos.x, worldPos.y, worldPos.z - 8);
      this.scene.add(mesh);
      this.enemyFortressBlocks.push({ gridX: gx, gridZ: gz, type, mesh, hp: BLOCKS[type]?.hp || 100 });
    });
  }

  // ═══════════ MOUSE HANDLING ═══════════
  onMouseMove(e) {
    this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    this.mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;

    if (this.state === State.BUILD && this.ghostBlock) {
      this.raycaster.setFromCamera(this.mouse, this.camera);
      const intersection = new THREE.Vector3();
      if (this.raycaster.ray.intersectPlane(this.groundPlane, intersection)) {
        const { gx, gz } = this.worldToGrid(intersection.x, intersection.z);
        if (gx >= 0 && gx < GRID_SIZE && gz >= 0 && gz < GRID_SIZE) {
          const worldPos = this.gridToWorld(gx, gz);
          this.ghostBlock.position.copy(worldPos);
          this.ghostBlock.visible = !this.isGridOccupied(gx, gz);
        } else {
          this.ghostBlock.visible = false;
        }
      }
    }
  }

  onCanvasClick(e) {
    if (this.state === State.BUILD) {
      this.raycaster.setFromCamera(this.mouse, this.camera);
      const intersection = new THREE.Vector3();
      if (this.raycaster.ray.intersectPlane(this.groundPlane, intersection)) {
        const { gx, gz } = this.worldToGrid(intersection.x, intersection.z);
        this.placeBlock(gx, gz, this.selectedBuildType);
      }
    } else if (this.state === State.BATTLE) {
      this.playerAttack();
    }
  }

  onRightClick(e) {
    if (this.state === State.BUILD) {
      this.raycaster.setFromCamera(this.mouse, this.camera);
      const intersection = new THREE.Vector3();
      if (this.raycaster.ray.intersectPlane(this.groundPlane, intersection)) {
        const { gx, gz } = this.worldToGrid(intersection.x, intersection.z);
        this.removeBlock(gx, gz);
      }
    }
  }

  // ═══════════ COMBAT ═══════════
  playerAttack() {
    if (this.state !== State.BATTLE || !this.playerModel || !this.enemyModel) return;

    this.sound.playShoot();
    const dir = new THREE.Vector3().subVectors(this.enemyPos, this.playerPos).normalize();
    const proj = createProjectile(this.selectedHero.color);
    proj.position.copy(this.playerPos).add(new THREE.Vector3(0, 1.2, 0));
    proj.userData.velocity = dir.multiplyScalar(20);
    proj.userData.damage = (5 + this.selectedHero.stats.attack / 10) * this.surgeMultiplier;
    proj.userData.isPlayer = true;
    proj.userData.life = 3;
    this.scene.add(proj);
    this.projectiles.push(proj);
  }

  useAbility(index) {
    if (this.state !== State.BATTLE) return;
    if (this.abilityCooldowns[index] > 0) return;
    if (!this.selectedHero) return;

    const ability = this.selectedHero.abilities[index];
    if (!ability) return;

    this.abilityCooldowns[index] = ability.cooldown;
    this.abilitiesUsed++;

    if (index === 3) this.sound.playUltimate();
    else this.sound.playAbility();

    if (ability.damage > 0) {
      // Fire ability projectile
      const dir = new THREE.Vector3().subVectors(this.enemyPos, this.playerPos).normalize();
      const proj = createProjectile(this.selectedHero.color);
      proj.position.copy(this.playerPos).add(new THREE.Vector3(0, 1.2, 0));
      proj.userData.velocity = dir.multiplyScalar(15);
      proj.userData.damage = ability.damage;
      proj.userData.isPlayer = true;
      proj.userData.life = 4;
      proj.scale.set(1.5, 1.5, 1.5);
      this.scene.add(proj);
      this.projectiles.push(proj);

      // Create explosion at ability hit location predicted
      const predicted = this.playerPos.clone().add(dir.multiplyScalar(5));
      this.explosions.push(...createExplosion(predicted, this.scene, this.selectedHero.color));
    }

    this.showDamageNumber(`${ability.name}!`, this.playerPos, this.selectedHero.colorHex);
  }

  enemyAI(delta) {
    if (!this.enemyModel || !this.playerModel) return;

    // Simple AI: Move toward player, attack when close
    const toPlayer = new THREE.Vector3().subVectors(this.playerPos, this.enemyPos);
    const dist = toPlayer.length();

    if (dist > 5) {
      // Move toward player
      const moveDir = toPlayer.normalize().multiplyScalar(3 * delta);
      this.enemyPos.add(moveDir);
    } else {
      // Attack every ~2 seconds
      if (Math.random() < delta * 0.5) {
        const dir = toPlayer.normalize();
        const proj = createProjectile(this.enemyHero.color);
        proj.position.copy(this.enemyPos).add(new THREE.Vector3(0, 1.2, 0));
        proj.userData.velocity = dir.multiplyScalar(12);
        proj.userData.damage = 3 + this.enemyHero.stats.attack / 15;
        proj.userData.isPlayer = false;
        proj.userData.life = 3;
        this.scene.add(proj);
        this.projectiles.push(proj);
      }
    }

    // Keep enemy on field
    this.enemyPos.x = THREE.MathUtils.clamp(this.enemyPos.x, -12, 12);
    this.enemyPos.z = THREE.MathUtils.clamp(this.enemyPos.z, -16, 16);
    this.enemyPos.y = 0.15;
    this.enemyModel.position.copy(this.enemyPos);

    // Face player
    this.enemyModel.lookAt(this.playerPos.x, 0.15, this.playerPos.z);
  }

  updateProjectiles(delta) {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const proj = this.projectiles[i];
      proj.position.add(proj.userData.velocity.clone().multiplyScalar(delta));
      proj.userData.life -= delta;

      if (proj.userData.life <= 0) {
        this.scene.remove(proj);
        this.projectiles.splice(i, 1);
        continue;
      }

      // Check hit
      if (proj.userData.isPlayer) {
        // Hit enemy?
        if (proj.position.distanceTo(this.enemyPos) < 1.5) {
          this.enemyHP -= proj.userData.damage;
          this.damageDealt += proj.userData.damage;
          this.addCombo();
          this.sound.playHit();
          this.showDamageNumber(Math.round(proj.userData.damage), this.enemyPos, '#ef4444');
          this.explosions.push(...createExplosion(proj.position, this.scene, 0xef4444));
          this.scene.remove(proj);
          this.projectiles.splice(i, 1);

          if (this.enemyHP <= 0) {
            this.enemyHP = 0;
            this.showResult(true);
          }
        }
        // Hit enemy blocks?
        for (let j = this.enemyFortressBlocks.length - 1; j >= 0; j--) {
          const block = this.enemyFortressBlocks[j];
          if (proj.position.distanceTo(block.mesh.position) < 1.5) {
            block.hp -= proj.userData.damage;
            this.sound.playHit();
            if (block.hp <= 0) {
              this.sound.playExplosion();
              this.explosions.push(...createExplosion(block.mesh.position, this.scene));
              this.scene.remove(block.mesh);
              this.enemyFortressBlocks.splice(j, 1);
              if (block.type === 'core') {
                this.showResult(true);
              }
            }
            this.scene.remove(proj);
            this.projectiles.splice(i, 1);
            break;
          }
        }
      } else {
        // Hit player?
        if (proj.position.distanceTo(this.playerPos) < 1.5) {
          this.playerHP -= proj.userData.damage;
          this.sound.playDamage();
          this.showDamageNumber(Math.round(proj.userData.damage), this.playerPos, '#f59e0b');
          this.explosions.push(...createExplosion(proj.position, this.scene, 0xf59e0b));
          this.scene.remove(proj);
          this.projectiles.splice(i, 1);

          if (this.playerHP <= 0) {
            this.playerHP = 0;
            this.showResult(false);
          }
        }
      }
    }
  }

  updateExplosions(delta) {
    for (let i = this.explosions.length - 1; i >= 0; i--) {
      const p = this.explosions[i];
      p.position.add(p.userData.velocity);
      p.userData.life -= delta * 2;
      p.scale.setScalar(p.userData.life);
      if (p.userData.life <= 0) {
        this.scene.remove(p);
        this.explosions.splice(i, 1);
      }
    }
  }

  showDamageNumber(text, worldPos, color = '#f59e0b') {
    const container = document.getElementById('damage-numbers');
    const el = document.createElement('div');
    el.className = 'damage-number';
    el.textContent = text;
    el.style.color = color;

    // Project 3D → 2D
    const screenPos = worldPos.clone().add(new THREE.Vector3(0, 2, 0));
    screenPos.project(this.camera);
    const x = (screenPos.x * 0.5 + 0.5) * window.innerWidth;
    const y = (-screenPos.y * 0.5 + 0.5) * window.innerHeight;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;

    container.appendChild(el);
    setTimeout(() => el.remove(), 1000);
  }

  addKillfeed(text) {
    const feed = document.getElementById('killfeed');
    const entry = document.createElement('div');
    entry.className = 'killfeed-entry';
    entry.textContent = text;
    feed.appendChild(entry);
    setTimeout(() => entry.remove(), 4000);
    // Keep max 5
    while (feed.children.length > 5) feed.firstChild.remove();
  }

  showResult(victory) {
    const title = document.getElementById('result-title');
    const subtitle = document.getElementById('result-subtitle');
    title.textContent = victory ? 'VICTORY' : 'DEFEAT';
    title.className = `result-title ${victory ? 'victory' : 'defeat'}`;
    subtitle.textContent = victory ? 'Your fortress stands supreme!' : 'Your fortress has fallen...';

    document.getElementById('stat-damage').textContent = Math.round(this.damageDealt);
    document.getElementById('stat-blocks').textContent = this.fortressBlocks.length;
    document.getElementById('stat-abilities').textContent = this.abilitiesUsed;
    document.getElementById('stat-combo').textContent = this.maxCombo;

    if (victory) this.sound.playVictory();
    else this.sound.playDefeat();

    setTimeout(() => this.switchState(State.RESULT), 500);
  }

  // ═══════════ REALITY SHIFT ═══════════
  triggerRealityShift() {
    const realms = ARENA_REALMS.filter(r => r !== this.currentRealm);
    this.currentRealm = realms[Math.floor(Math.random() * realms.length)];

    // Show warning
    const warning = document.getElementById('reality-shift-warning');
    warning.classList.add('active');
    setTimeout(() => warning.classList.remove('active'), 3000);
    this.sound.playRealityShift();

    // Change lighting & fog based on realm
    switch (this.currentRealm) {
      case 'fire':
        this.scene.fog = new THREE.FogExp2(0x1a0500, 0.015);
        this.dirLight.color.set(0xff6b35);
        this.ambientLight.color.set(0x4a1500);
        this.addKillfeed('🔥 REALITY SHIFT: FIRE REALM');
        break;
      case 'frost':
        this.scene.fog = new THREE.FogExp2(0x001020, 0.015);
        this.dirLight.color.set(0x4fc3f7);
        this.ambientLight.color.set(0x0a2040);
        this.addKillfeed('❄ REALITY SHIFT: FROST REALM');
        break;
      case 'void':
        this.scene.fog = new THREE.FogExp2(0x0a000a, 0.02);
        this.dirLight.color.set(0x9c27b0);
        this.ambientLight.color.set(0x200030);
        this.addKillfeed('🌀 REALITY SHIFT: GRAVITY VOID');
        break;
      default:
        this.scene.fog = new THREE.FogExp2(0x06060f, 0.012);
        this.dirLight.color.set(0x8b7bd4);
        this.ambientLight.color.set(0x2a1a4a);
        this.addKillfeed('✨ REALITY RESTORED');
        break;
    }
  }

  // ═══════════ DASH ═══════════
  performDash() {
    if (this.dashCooldown > 0 || this.isDashing) return;
    this.sound.playDash();
    this.isDashing = true;
    this.dashDuration = 0.2;
    this.dashCooldown = 2.0;
    const moveDir = new THREE.Vector3();
    if (this.keys['w'] || this.keys['arrowup']) moveDir.z -= 1;
    if (this.keys['s'] || this.keys['arrowdown']) moveDir.z += 1;
    if (this.keys['a'] || this.keys['arrowleft']) moveDir.x -= 1;
    if (this.keys['d'] || this.keys['arrowright']) moveDir.x += 1;
    if (moveDir.length() === 0) moveDir.z = -1;
    this.dashDir.copy(moveDir.normalize());
  }

  updateDash(delta) {
    if (this.dashCooldown > 0) this.dashCooldown -= delta;
    const dashEl = document.getElementById('dash-indicator');
    if (dashEl) {
      dashEl.classList.toggle('ready', this.dashCooldown <= 0);
      dashEl.classList.toggle('cooldown', this.dashCooldown > 0);
      const text = dashEl.querySelector('.dash-text');
      if (text) text.textContent = this.dashCooldown > 0 ? `DASH ${Math.ceil(this.dashCooldown)}s` : 'DASH READY';
    }
    if (this.isDashing && this.dashDuration > 0) {
      this.dashDuration -= delta;
      const speed = 40;
      this.playerPos.add(this.dashDir.clone().multiplyScalar(speed * delta));
      this.playerPos.x = THREE.MathUtils.clamp(this.playerPos.x, -12, 12);
      this.playerPos.z = THREE.MathUtils.clamp(this.playerPos.z, -16, 16);
      if (this.playerModel) this.playerModel.position.copy(this.playerPos);
      if (this.dashDuration <= 0) this.isDashing = false;
    }
  }

  // ═══════════ COMBO ═══════════
  addCombo() {
    this.combo++;
    this.comboTimer = 3;
    if (this.combo > this.maxCombo) this.maxCombo = this.combo;
    this.sound.playCombo();
    const el = document.getElementById('combo-counter');
    const val = document.getElementById('combo-value');
    if (el && val) { val.textContent = this.combo; el.classList.add('active'); }
  }

  updateCombo(delta) {
    if (this.comboTimer > 0) {
      this.comboTimer -= delta;
      if (this.comboTimer <= 0) {
        this.combo = 0;
        const el = document.getElementById('combo-counter');
        if (el) el.classList.remove('active');
      }
    }
  }

  // ═══════════ POWER SURGE ═══════════
  triggerPowerSurge() {
    const surges = [
      { name: 'ATTACK BOOST', mult: 1.5 },
      { name: 'SPEED BOOST', mult: 1 },
      { name: 'DEFENSE AURA', mult: 0.7 },
    ];
    this.activeSurge = surges[Math.floor(Math.random() * surges.length)];
    this.surgeMultiplier = this.activeSurge.mult;
    this.sound.playPowerSurge();
    const el = document.getElementById('power-surge-alert');
    const text = document.getElementById('surge-text');
    if (el && text) {
      text.textContent = `POWER SURGE: ${this.activeSurge.name}`;
      el.classList.add('active');
      setTimeout(() => el.classList.remove('active'), 4000);
    }
    this.addKillfeed(`⚡ POWER SURGE: ${this.activeSurge.name}`);
    setTimeout(() => { this.surgeMultiplier = 1; this.activeSurge = null; }, 10000);
  }

  // ═══════════ MINIMAP ═══════════
  renderMinimap() {
    if (!this.minimapCtx) return;
    const ctx = this.minimapCtx;
    const w = 160, h = 160;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(6,6,15,0.8)';
    ctx.fillRect(0, 0, w, h);
    const scale = w / 34;
    const cx = w / 2, cy = h / 2;
    ctx.fillStyle = 'rgba(139,92,246,0.2)';
    ctx.beginPath(); ctx.arc(cx, cy + 25, 22, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(239,68,68,0.2)';
    ctx.beginPath(); ctx.arc(cx, cy - 25, 22, 0, Math.PI * 2); ctx.fill();
    this.fortressBlocks.forEach(b => {
      ctx.fillStyle = b.type === 'core' ? '#8b5cf6' : b.type === 'turret' ? '#ef4444' : '#6b7280';
      ctx.fillRect(cx + b.mesh.position.x * scale - 2, cy + b.mesh.position.z * scale - 2, 4, 4);
    });
    ctx.fillStyle = '#10b981';
    ctx.beginPath(); ctx.arc(cx + this.playerPos.x * scale, cy + this.playerPos.z * scale, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath(); ctx.arc(cx + this.enemyPos.x * scale, cy + this.enemyPos.z * scale, 4, 0, Math.PI * 2); ctx.fill();
  }

  // ═══════════ UPDATE LOOP ═══════════
  update(delta) {
    const time = this.clock.getElapsedTime();

    // Animate floating objects
    this.scene.traverse(obj => {
      if (obj.userData.float) {
        const offset = obj.userData.floatOffset || 0;
        const speed = obj.userData.floatSpeed || 1;
        obj.position.y += Math.sin(time * speed + offset) * 0.003;
      }
      if (obj.userData.rotate) {
        obj.rotation.y += delta * 0.5;
      }
    });

    // Particle drift
    if (this.particles) {
      const positions = this.particles.geometry.attributes.position.array;
      for (let i = 0; i < positions.length; i += 3) {
        positions[i + 1] += delta * 0.3;
        if (positions[i + 1] > 15) positions[i + 1] = -5;
      }
      this.particles.geometry.attributes.position.needsUpdate = true;
    }

    // Title rotation
    if (this.state === State.TITLE || this.state === State.MODES) {
      if (this.island) {
        this.island.rotation.y += delta * 0.15;
      }
      this.camera.position.x = Math.sin(time * 0.2) * 3;
    }

    // Hero select rotation
    if (this.state === State.HERO_SELECT) {
      this.titleHeroes.forEach(h => {
        h.rotation.y += delta * 0.8;
      });
    }

    // Build timer
    if (this.state === State.BUILD && this.buildTimerActive) {
      this.buildTimer -= delta;
      const timerEl = document.getElementById('timer-value');
      timerEl.textContent = Math.max(0, Math.ceil(this.buildTimer));
      if (this.buildTimer <= 5) timerEl.style.color = '#ef4444';
      else timerEl.style.color = '#f59e0b';

      if (this.buildTimer <= 0) {
        this.switchState(State.BATTLE);
      }
    }

    // Battle logic
    if (this.state === State.BATTLE) {
      // Match timer
      if (this.matchTimerActive) {
        this.matchTimer -= delta;
        const mins = Math.floor(this.matchTimer / 60);
        const secs = Math.floor(this.matchTimer % 60);
        document.getElementById('match-timer').textContent =
          `${mins}:${secs.toString().padStart(2, '0')}`;

        if (this.matchTimer <= 0) {
          this.showResult(this.playerHP > this.enemyHP);
        }
      }

      // Update new systems
      this.updateDash(delta);
      this.updateCombo(delta);

      // Power surge timer
      if (!this.powerSurgeTimer) this.powerSurgeTimer = 20 + Math.random() * 25;
      this.powerSurgeTimer -= delta;
      if (this.powerSurgeTimer <= 0) {
        this.triggerPowerSurge();
        this.powerSurgeTimer = 20 + Math.random() * 25;
      }

      // Player movement (WASD)
      if (this.playerModel) {
        const moveDir = new THREE.Vector3();
        if (this.keys['w'] || this.keys['arrowup']) moveDir.z -= 1;
        if (this.keys['s'] || this.keys['arrowdown']) moveDir.z += 1;
        if (this.keys['a'] || this.keys['arrowleft']) moveDir.x -= 1;
        if (this.keys['d'] || this.keys['arrowright']) moveDir.x += 1;

        if (moveDir.length() > 0) {
          moveDir.normalize().multiplyScalar(this.playerSpeed * delta);
          this.playerPos.add(moveDir);
          this.playerPos.x = THREE.MathUtils.clamp(this.playerPos.x, -12, 12);
          this.playerPos.z = THREE.MathUtils.clamp(this.playerPos.z, -16, 16);
          this.playerPos.y = 0.15;
          this.playerModel.position.copy(this.playerPos);

          // Face movement direction
          this.playerModel.lookAt(
            this.playerPos.x + moveDir.x,
            0.15,
            this.playerPos.z + moveDir.z
          );
        }

        // Camera follow
        this.controls.target.lerp(this.playerPos, 0.05);
      }

      // Enemy AI
      this.enemyAI(delta);

      // Projectiles
      this.updateProjectiles(delta);

      // Explosions
      this.updateExplosions(delta);

      // Cooldowns
      for (let i = 0; i < this.abilityCooldowns.length; i++) {
        if (this.abilityCooldowns[i] > 0) {
          this.abilityCooldowns[i] -= delta;
          if (this.abilityCooldowns[i] < 0) this.abilityCooldowns[i] = 0;
        }
        // Update UI
        const slot = document.getElementById(`ability-${i + 1}`);
        if (slot) {
          const maxCD = this.selectedHero?.abilities[i]?.cooldown || 1;
          const pct = (this.abilityCooldowns[i] / maxCD) * 100;
          slot.querySelector('.ability-cooldown').style.height = `${pct}%`;
          slot.classList.toggle('on-cooldown', this.abilityCooldowns[i] > 0);
        }
      }

      // Health/Mana UI
      const pFill = document.getElementById('player-health-fill');
      const eFill = document.getElementById('enemy-health-fill');
      const pText = document.getElementById('player-health-text');
      const eText = document.getElementById('enemy-health-text');
      if (pFill) pFill.style.width = `${(this.playerHP / this.playerMaxHP) * 100}%`;
      if (eFill) eFill.style.width = `${(this.enemyHP / this.enemyMaxHP) * 100}%`;
      if (pText) pText.textContent = `${Math.round(this.playerHP)} / ${this.playerMaxHP}`;
      if (eText) eText.textContent = `${Math.round(this.enemyHP)} / ${this.enemyMaxHP}`;

      // Mana regen
      this.playerMana = Math.min(100, this.playerMana + delta * 5);
      const mFill = document.getElementById('player-mana-fill');
      if (mFill) mFill.style.width = `${this.playerMana}%`;

      // Reality shift
      this.realmShiftTimer -= delta;
      if (this.realmShiftTimer <= 0) {
        this.triggerRealityShift();
        this.realmShiftTimer = 25 + Math.random() * 20;
      }

      // Turret auto-fire
      this.fortressBlocks.filter(b => b.type === 'turret').forEach(turret => {
        if (!turret._lastFire) turret._lastFire = 0;
        turret._lastFire += delta;
        if (turret._lastFire > 2.5) {
          turret._lastFire = 0;
          const dir = new THREE.Vector3().subVectors(this.enemyPos, turret.mesh.position).normalize();
          const proj = createProjectile(0xef4444);
          proj.position.copy(turret.mesh.position).add(new THREE.Vector3(0, 1.8, 0));
          proj.userData.velocity = dir.multiplyScalar(10);
          proj.userData.damage = 8;
          proj.userData.isPlayer = true;
          proj.userData.life = 4;
          this.scene.add(proj);
          this.projectiles.push(proj);
        }
      });

      // Minimap
      this.renderMinimap();
    }
  }

  // ═══════════ RENDER LOOP ═══════════
  animate() {
    requestAnimationFrame(() => this.animate());

    const delta = Math.min(this.clock.getDelta(), 0.1);

    this.update(delta);
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }
}

// ═══════════ BOOT ═══════════
window.addEventListener('DOMContentLoaded', () => {
  window.game = new FortressFablesGame();
});
