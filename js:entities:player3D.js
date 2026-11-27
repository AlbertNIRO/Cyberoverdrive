import * as THREE from 'three';
import { SKINS } from '../config/skins.js';
import { WEAPONS } from '../config/weapons.js';
import { GAME_CONFIG } from '../config/constants.js';

export class Player3D {
  constructor(scene, id, name, skinId, weaponId, isBot = false) {
    this.scene = scene;
    this.id = id;
    this.name = name;
    this.isBot = isBot;
    this.hp = GAME_CONFIG.MAX_HP;
    this.score = 0;
    this.weaponIndex = Math.max(0, WEAPONS.findIndex(w => w.id === weaponId));
    this.fireTimer = 0;
    this.dashTimer = 0;
    this.dashCooldown = 0;
    this.radius = 1.1;

    this.skin = SKINS.find(s => s.id === skinId) || SKINS[0];
    this.mesh = this.createMesh(this.skin);
    this.respawn();
    this.scene.add(this.mesh);
  }

  createMesh(skin) {
    const group = new THREE.Group();
    let geo;
    switch (skin.shape) {
      case 'box': geo = new THREE.BoxGeometry(1.7, 1.7, 1.7); break;
      case 'sphere': geo = new THREE.SphereGeometry(1.05, 16, 16); break;
      case 'octa': geo = new THREE.OctahedronGeometry(1.2); break;
      case 'torus': geo = new THREE.TorusGeometry(0.9, 0.35, 10, 20); break;
      default: geo = new THREE.ConeGeometry(1.0, 2.2, 8); geo.rotateX(Math.PI / 2); break;
    }

    const mat = new THREE.MeshStandardMaterial({
      color: skin.color,
      emissive: skin.emissive,
      roughness: 0.3,
      metalness: 0.6
    });
    const body = new THREE.Mesh(geo, mat);
    body.position.y = 1.1;
    group.add(body);

    // Waffenlauf vorne
    const barrel = new THREE.Mesh(
      new THREE.BoxGeometry(0.3, 0.3, 1.2),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    barrel.position.set(0, 1.1, 1.0);
    group.add(barrel);

    return group;
  }

  get weapon() {
    return WEAPONS[this.weaponIndex];
  }

  swapWeapon() {
    this.weaponIndex = (this.weaponIndex + 1) % WEAPONS.length;
  }

  respawn() {
    const range = GAME_CONFIG.ARENA_SIZE * 0.38;
    this.mesh.position.set((Math.random() - 0.5) * range * 2, 0, (Math.random() - 0.5) * range * 2);
    this.hp = GAME_CONFIG.MAX_HP;
  }

  triggerDash() {
    if (this.dashCooldown <= 0) {
      this.dashTimer = GAME_CONFIG.DASH_DURATION;
      this.dashCooldown = GAME_CONFIG.DASH_COOLDOWN;
      return true;
    }
    return false;
  }

  update(dt, moveVec, aimVec, obstacles) {
    this.fireTimer = Math.max(0, this.fireTimer - dt);
    this.dashCooldown = Math.max(0, this.dashCooldown - dt);
    this.dashTimer = Math.max(0, this.dashTimer - dt);

    const speed = GAME_CONFIG.PLAYER_SPEED * (this.dashTimer > 0 ? GAME_CONFIG.DASH_MULTIPLIER : 1);
    const half = GAME_CONFIG.ARENA_SIZE / 2 - 1.5;

    let nx = THREE.MathUtils.clamp(this.mesh.position.x + moveVec.x * speed * dt, -half, half);
    let nz = THREE.MathUtils.clamp(this.mesh.position.z + moveVec.y * speed * dt, -half, half);

    // Kollision mit 3D-Säulen
    for (const obs of obstacles) {
      const dx = nx - obs.x;
      const dz = nz - obs.z;
      const dist = Math.hypot(dx, dz);
      const minDist = this.radius + obs.radius;
      if (dist < minDist && dist > 0.001) {
        nx = obs.x + (dx / dist) * minDist;
        nz = obs.z + (dz / dist) * minDist;
      }
    }

    this.mesh.position.set(nx, 0, nz);

    if (aimVec && aimVec.lengthSq() > 0.01) {
      this.mesh.rotation.y = Math.atan2(aimVec.x, aimVec.y);
    }
  }

  destroy() {
    this.scene.remove(this.mesh);
  }
}