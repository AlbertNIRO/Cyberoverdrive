import * as THREE from 'three';
import { GAME_CONFIG } from '../config/constants.js';

export class Pickup3D {
  constructor(scene) {
    this.scene = scene;
    this.type = Math.random() > 0.4 ? 'heal' : 'score';
    const color = this.type === 'heal' ? 0x00ff88 : 0xffbe0b;

    this.mesh = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.75),
      new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.6 })
    );
    const r = GAME_CONFIG.ARENA_SIZE * 0.35;
    this.mesh.position.set((Math.random() - 0.5) * r * 2, 1.2, (Math.random() - 0.5) * r * 2);
    this.scene.add(this.mesh);
  }

  update(dt) {
    this.mesh.rotation.y += 2.5 * dt;
    this.mesh.position.y = 1.2 + Math.sin(performance.now() * 0.005) * 0.25;
  }

  destroy() {
    this.scene.remove(this.mesh);
  }
}