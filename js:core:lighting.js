import * as THREE from 'three';

export function setupLighting(scene) {
  const ambient = new THREE.AmbientLight(0x4060ff, 1.1);
  scene.add(ambient);

  const dirLight = new THREE.DirectionalLight(0xffffff, 1.5);
  dirLight.position.set(20, 40, 20);
  scene.add(dirLight);

  const neonPoint1 = new THREE.PointLight(0x00f0ff, 2.5, 50);
  neonPoint1.position.set(-18, 6, -18);
  scene.add(neonPoint1);

  const neonPoint2 = new THREE.PointLight(0xff2a6d, 2.5, 50);
  neonPoint2.position.set(18, 6, 18);
  scene.add(neonPoint2);
}