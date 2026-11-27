import * as THREE from 'three';

export class BotController {
  update(bot, players) {
    let target = null;
    let bestDist = Infinity;

    for (const p of players) {
      if (p.id === bot.id) continue;
      const d = bot.mesh.position.distanceTo(p.mesh.position);
      if (d < bestDist) {
        bestDist = d;
        target = p;
      }
    }

    if (!target) return { move: new THREE.Vector2(), aim: new THREE.Vector2(0, 1), fire: false };

    const dir = new THREE.Vector2(
      target.mesh.position.x - bot.mesh.position.x,
      target.mesh.position.z - bot.mesh.position.z
    ).normalize();

    // Abstand halten & strafen
    const strafe = new THREE.Vector2(-dir.y, dir.x).multiplyScalar(Math.sin(performance.now() * 0.002 + bot.score));
    const approach = bestDist > 12 ? dir : (bestDist < 7 ? dir.clone().negate() : new THREE.Vector2());
    const move = approach.add(strafe).normalize();

    return { move, aim: dir, fire: bestDist < 26 };
  }
}