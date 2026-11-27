import * as THREE from 'three';

export class KeyboardMouseInput {
  constructor(camera) {
    this.camera = camera;
    this.keys = {};
    this.mouseNdc = new THREE.Vector2();
    this.firing = false;
    this.dashPressed = false;
    this.swapPressed = false;
    this.raycaster = new THREE.Raycaster();
    this.groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

    window.addEventListener('keydown', (e) => {
      this.keys[e.code] = true;
      if (e.code === 'Space') this.dashPressed = true;
      if (e.code === 'KeyQ') this.swapPressed = true;
    });
    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });
    window.addEventListener('mousemove', (e) => {
      this.mouseNdc.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.mouseNdc.y = -(e.clientY / window.innerHeight) * 2 + 1;
    });
    window.addEventListener('mousedown', (e) => {
      if (e.button === 0 && e.target.tagName === 'CANVAS') this.firing = true;
    });
    window.addEventListener('mouseup', () => {
      this.firing = false;
    });
  }

  getMoveVector() {
    let x = 0, z = 0;
    if (this.keys['KeyW'] || this.keys['ArrowUp']) z -= 1;
    if (this.keys['KeyS'] || this.keys['ArrowDown']) z += 1;
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) x -= 1;
    if (this.keys['KeyD'] || this.keys['ArrowRight']) x += 1;
    const v = new THREE.Vector2(x, z);
    if (v.length() > 1) v.normalize();
    return v;
  }

  getAimDirection(playerPos) {
    this.raycaster.setFromCamera(this.mouseNdc, this.camera);
    const hit = new THREE.Vector3();
    if (this.raycaster.ray.intersectPlane(this.groundPlane, hit)) {
      const dir = new THREE.Vector2(hit.x - playerPos.x, hit.z - playerPos.z);
      if (dir.length() > 0.01) return dir.normalize();
    }
    return null;
  }
}