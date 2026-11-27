import * as THREE from 'three';
import { GAME_CONFIG } from '../config/constants.js';

export class ArenaBuilder {
  constructor(scene) {
    this.scene = scene;
    this.obstacles = [];
  }

  build() {
    const size = GAME_CONFIG.ARENA_SIZE;

    // Boden & Neon-Gitter
    const floorGeo = new THREE.PlaneGeometry(size, size);
    const floorMat = new THREE.MeshStandardMaterial({ color: 0x0b1021, roughness: 0.7 });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    this.scene.add(floor);

    const grid = new THREE.GridHelper(size, 30, 0x00f0ff, 0x162447);
    grid.position.y = 0.02;
    this.scene.add(grid);

    // Außenwände
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x1a2b55, emissive: 0x002244 });
    const half = size / 2;
    const walls = [
      { x: 0, z: -half, w: size, d: 1 },
      { x: 0, z: half, w: size, d: 1 },
      { x: -half, z: 0, w: 1, d: size },
      { x: half, z: 0, w: 1, d: size }
    ];

    walls.forEach(w => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w.w, 3, w.d), wallMat);
      mesh.position.set(w.x, 1.5, w.z);
      this.scene.add(mesh);
    });

    // 3D-Säulen als Deckung
    const pillarPositions = [
      [-12, -12], [12, -12], [-12, 12], [12, 12], [0, 0]
    ];
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x223366, emissive: 0x111133 });

    pillarPositions.forEach(([x, z]) => {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 4, 8), pillarMat);
      pillar.position.set(x, 2, z);
      this.scene.add(pillar);
      this.obstacles.push({ x, z, radius: 2.4 });
    });
  }
}