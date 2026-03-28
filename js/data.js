/* ═══════════════════════════════════════════════════════
   FORTRESS FABLES — Hero & Block Data
   ═══════════════════════════════════════════════════════ */

export const HEROES = [
  {
    id: 'tank',
    name: 'Ironclad',
    class: 'TANK',
    icon: '🛡',
    description: 'An unbreakable titan of living stone. Ironclad absorbs punishment for allies and shatters enemies with seismic force.',
    color: 0x4a90d9,
    colorHex: '#4a90d9',
    stats: { hp: 95, attack: 40, defense: 90, speed: 30 },
    abilities: [
      { key: 'Q', name: 'Stone Slam', desc: 'Smash the ground, damaging nearby enemies', cooldown: 4, damage: 25 },
      { key: 'W', name: 'Iron Wall', desc: 'Raise a temporary shield wall blocking projectiles', cooldown: 8, damage: 0 },
      { key: 'E', name: 'Seismic Charge', desc: 'Dash forward knocking enemies aside', cooldown: 6, damage: 15 },
      { key: 'R', name: 'Titan\'s Wrath', desc: 'Become invulnerable and deal AOE damage for 4s', cooldown: 20, damage: 50 },
    ]
  },
  {
    id: 'assassin',
    name: 'Shadowveil',
    class: 'ASSASSIN',
    icon: '🗡',
    description: 'A phantom blade from the Void Realm. Shadowveil strikes from the shadows and vanishes before the enemy can react.',
    color: 0x9333ea,
    colorHex: '#9333ea',
    stats: { hp: 45, attack: 90, defense: 25, speed: 95 },
    abilities: [
      { key: 'Q', name: 'Shadow Strike', desc: 'Teleport behind target and backstab', cooldown: 3, damage: 35 },
      { key: 'W', name: 'Vanish', desc: 'Turn invisible for 3 seconds', cooldown: 10, damage: 0 },
      { key: 'E', name: 'Blade Storm', desc: 'Spin dealing rapid damage to all nearby', cooldown: 6, damage: 20 },
      { key: 'R', name: 'Death Mark', desc: 'Mark an enemy — they take 3x damage for 5s', cooldown: 22, damage: 0 },
    ]
  },
  {
    id: 'mage',
    name: 'Arcanist',
    class: 'MAGE',
    icon: '🔮',
    description: 'Master of the arcane elements. The Arcanist channels devastating spells from a distance to obliterate fortresses.',
    color: 0x06b6d4,
    colorHex: '#06b6d4',
    stats: { hp: 50, attack: 85, defense: 30, speed: 55 },
    abilities: [
      { key: 'Q', name: 'Arcane Bolt', desc: 'Fire a homing bolt of pure energy', cooldown: 2, damage: 20 },
      { key: 'W', name: 'Frost Nova', desc: 'Freeze all nearby enemies in place', cooldown: 8, damage: 10 },
      { key: 'E', name: 'Meteor', desc: 'Call down a meteor on target area', cooldown: 10, damage: 45 },
      { key: 'R', name: 'Reality Rift', desc: 'Open a rift that pulls enemies in and explodes', cooldown: 25, damage: 60 },
    ]
  },
  {
    id: 'support',
    name: 'Luminary',
    class: 'SUPPORT',
    icon: '✨',
    description: 'A radiant healer from the Celestial Spire. Luminary empowers allies and weakens foes with holy light.',
    color: 0xfbbf24,
    colorHex: '#fbbf24',
    stats: { hp: 60, attack: 35, defense: 55, speed: 65 },
    abilities: [
      { key: 'Q', name: 'Holy Beam', desc: 'Fires a beam that heals allies or damages enemies', cooldown: 3, damage: 15 },
      { key: 'W', name: 'Sanctum Aura', desc: 'Create an area that regenerates ally HP', cooldown: 12, damage: 0 },
      { key: 'E', name: 'Purify', desc: 'Remove debuffs and grant speed boost', cooldown: 8, damage: 0 },
      { key: 'R', name: 'Divine Shield', desc: 'Grant invulnerability to all allies for 3s', cooldown: 24, damage: 0 },
    ]
  },
  {
    id: 'summoner',
    name: 'Beastlord',
    class: 'SUMMONER',
    icon: '🐲',
    description: 'Commander of mythical beasts. Beastlord summons ferocious creatures to overwhelm the enemy fortress.',
    color: 0x10b981,
    colorHex: '#10b981',
    stats: { hp: 55, attack: 70, defense: 45, speed: 50 },
    abilities: [
      { key: 'Q', name: 'Summon Wolf', desc: 'Call an ethereal wolf to attack enemies', cooldown: 5, damage: 18 },
      { key: 'W', name: 'Drake Breath', desc: 'Command your drake to breathe fire in a cone', cooldown: 8, damage: 30 },
      { key: 'E', name: 'Beast Frenzy', desc: 'All summoned creatures gain attack speed', cooldown: 10, damage: 0 },
      { key: 'R', name: 'Leviathan Call', desc: 'Summon a massive leviathan that devastates the area', cooldown: 28, damage: 70 },
    ]
  },
  {
    id: 'architect',
    name: 'Forgemaster',
    class: 'ARCHITECT',
    icon: '🔨',
    description: 'The ultimate fortress builder. Forgemaster can construct defenses mid-battle and repair damaged structures.',
    color: 0xf97316,
    colorHex: '#f97316',
    stats: { hp: 70, attack: 45, defense: 75, speed: 40 },
    abilities: [
      { key: 'Q', name: 'Turret Drop', desc: 'Instantly deploy a temporary auto-turret', cooldown: 6, damage: 12 },
      { key: 'W', name: 'Repair Pulse', desc: 'Repair all nearby structures for 30% HP', cooldown: 10, damage: 0 },
      { key: 'E', name: 'Barrier Wall', desc: 'Erect an indestructible wall for 4 seconds', cooldown: 12, damage: 0 },
      { key: 'R', name: 'Omega Fortress', desc: 'Transform area into an armored fortress zone', cooldown: 30, damage: 0 },
    ]
  }
];

export const BLOCKS = {
  wall:     { name: 'Wall',     icon: '🧱', color: 0x6b7280, hp: 100, defense: 2 },
  turret:   { name: 'Turret',   icon: '🗼', color: 0xef4444, hp: 60,  attack: 3 },
  trap:     { name: 'Trap',     icon: '⚡', color: 0xfbbf24, hp: 30,  slow: 1 },
  guardian: { name: 'Guardian', icon: '🐲', color: 0x10b981, hp: 80,  attack: 2 },
  core:     { name: 'Core',     icon: '💎', color: 0x8b5cf6, hp: 200, isCore: true },
};

export const GRID_SIZE = 9; // 9x9 building grid
export const CELL_SIZE = 2; // World units per cell
export const BUILD_TIME = 30; // Seconds for build phase
export const MATCH_TIME = 180; // 3 minutes for battle

export const ARENA_REALMS = ['normal', 'fire', 'frost', 'void'];
