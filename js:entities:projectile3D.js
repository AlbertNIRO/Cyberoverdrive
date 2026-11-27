import * as THREE from 'three';
import { GAME_CONFIG } from '../config/constants.js';

export class Projectile3D {
  constructor(scene, ownerId, pos, angle, weapon) {
    this.scene = scene;
    this.ownerId = ownerId;
    this.damage = weapon.damage;
    this.speed = weapon.speed;
    this.life = 1.6;
    this.vel = new THREE.Vector3(Math.sin(angle) * this.speed, 0, Math.cos(angle) * this.speed);

    const geo = new THREE.SphereGeometry(0.28, 8, 8);
    const mat = new THREE.MeshBasicMaterial({ color: weapon.color });
    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.position.set(pos.x, 1.1, pos.z);
    this.scene.add(this.mesh);
  }

  update(dt, obstacles) {
    this.life -= dt;
    this.mesh.position.addScaledVector(this.vel, dt);

    const half = GAME_CONFIG.ARENA_SIZE / 2;
    if (Math.abs(this.mesh.position.x) > half || Math.abs(this.mesh.position.z) > half) {
      this.life = 0;
    }

    for (const obs of obstacles) {
      if (Math.hypot(this.mesh.position.x - obs.x, this.mesh.position.z - obs.z) < obs.radius) {
        this.life = 0;
        break;
      }
    }
    return this.life > 0;
  }

  destroy() {
    this.scene.remove(this.mesh);
  }
}