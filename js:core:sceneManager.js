import * as THREE from 'three';

export class SceneManager {
  constructor(container) {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x050711);
    this.scene.fog = new THREE.FogExp2(0x050711, 0.012);

    this.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 200);
    this.camera.position.set(0, 22, 24);

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(this.renderer.domElement);

    window.addEventListener('resize', () => this.onResize());
  }

  onResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  followTarget(targetPos) {
    const desired = new THREE.Vector3(targetPos.x, targetPos.y + 20, targetPos.z + 20);
    this.camera.position.lerp(desired, 0.1);
    this.camera.lookAt(targetPos.x, targetPos.y, targetPos.z - 2);
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }
}