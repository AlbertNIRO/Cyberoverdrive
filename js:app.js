import { GAME_CONFIG } from './config/constants.js';
import { SceneManager } from './core/sceneManager.js';
import { setupLighting } from './core/lighting.js';
import { Sound } from './core/audioEngine.js';
import { InputManager } from './input/inputManager.js';
import { ArenaBuilder } from './world/arenaBuilder.js';
import { ParticleSystem } from './world/particles.js';
import { Player3D } from './entities/player3D.js';
import { Projectile3D } from './entities/projectile3D.js';
import { Pickup3D } from './entities/pickup3D.js';
import { BotController } from './ai/botController.js';
import { PeerNetwork } from './network/peerNetwork.js';
import { MenuUI } from './ui/menuUI.js';
import { HudUI } from './ui/hudUI.js';

class CyberOrbitGame {
  constructor() {
    this.sceneMgr = new SceneManager(document.getElementById('canvasContainer'));
    setupLighting(this.sceneMgr.scene);

    this.arena = new ArenaBuilder(this.sceneMgr.scene);
    this.arena.build();

    this.particles = new ParticleSystem(this.sceneMgr.scene);
    this.input = new InputManager(this.sceneMgr.camera);
    this.botAI = new BotController();
    this.net = new PeerNetwork();

    this.players = new Map();
    this.projectiles = [];
    this.pickups = [];
    this.localId = 'local';
    this.running = false;
    this.pickupTimer = 0;
    this.lastTime = performance.now();

    this.hud = new HudUI(() => this.stopToMenu());
    this.menu = new MenuUI({
      onStart: (mode, prefs, code) => this.handleStart(mode, prefs, code)
    });

    this.net.onData = (data, peerId) => this.handleNetworkData(data, peerId);
    requestAnimationFrame((t) => this.loop(t));
  }

  handleStart(mode, prefs, code) {
    Sound.init();
    this.clearEntities();

    if (mode === 'solo') {
      this.spawnPlayer('local', prefs.name, prefs.skinId, prefs.weaponId, false);
      for (let i = 0; i < GAME_CONFIG.BOT_COUNT; i++) {
        this.spawnPlayer(`bot_${i}`, `Bot-${i + 1}`, ['crimson_core', 'emerald_orb', 'solar_prism', 'void_knight'][i % 4], 'pulsar', true);
      }
      this.enterMatch('');
    } else if (mode === 'host') {
      this.net.host((roomId) => {
        this.spawnPlayer('local', prefs.name, prefs.skinId, prefs.weaponId, false);
        this.enterMatch(roomId);
      }, (msg) => this.menu.setStatus(msg));
    } else if (mode === 'join') {
      this.net.join(code, (roomId) => {
        this.spawnPlayer('local', prefs.name, prefs.skinId, prefs.weaponId, false);
        this.enterMatch(roomId);
      }, (msg) => this.menu.setStatus(msg));
    }
  }

  enterMatch(roomCode) {
    this.running = true;
    this.menu.show(false);
    this.hud.show(true, roomCode);
    this.input.enableTouchUI(true);
  }

  stopToMenu() {
    this.running = false;
    this.net.cleanup();
    this.clearEntities();
    this.input.enableTouchUI(false);
    this.hud.show(false);
    this.menu.show(true);
  }

  clearEntities() {
    this.players.forEach(p => p.destroy());
    this.players.clear();
    this.projectiles.forEach(b => b.destroy());
    this.projectiles = [];
    this.pickups.forEach(p => p.destroy());
    this.pickups = [];
  }

  spawnPlayer(id, name, skinId, weaponId, isBot) {
    const p = new Player3D(this.sceneMgr.scene, id, name, skinId, weaponId, isBot);
    this.players.set(id, p);
    return p;
  }

  fireWeapon(player) {
    if (player.fireTimer > 0) return;
    const w = player.weapon;
    player.fireTimer = w.cooldown;
    if (player.id === 'local') Sound.shoot();

    for (let i = 0; i < w.count; i++) {
      const offset = (Math.random() - 0.5) * w.spread;
      const proj = new Projectile3D(this.sceneMgr.scene, player.id, player.mesh.position, player.mesh.rotation.y + offset, w);
      this.projectiles.push(proj);
    }

    if (player.id === 'local') {
      this.net.broadcast({
        type: 'shoot',
        x: player.mesh.position.x,
        z: player.mesh.position.z,
        rot: player.mesh.rotation.y,
        weaponId: w.id
      });
    }
  }

  handleNetworkData(data, peerId) {
    if (data.type === 'state') {
      let remote = this.players.get(peerId);
      if (!remote) {
        remote = this.spawnPlayer(peerId, data.name, data.skinId, data.weaponId, false);
      }
      remote.mesh.position.set(data.x, 0, data.z);
      remote.mesh.rotation.y = data.rot;
      remote.hp = data.hp;
    } else if (data.type === 'shoot') {
      const remote = this.players.get(peerId);
      if (remote) {
        remote.mesh.position.set(data.x, 0, data.z);
        remote.mesh.rotation.y = data.rot;
        this.fireWeapon(remote);
      }
    }
  }

  loop(now) {
    requestAnimationFrame((t) => this.loop(t));
    const dt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;

    if (this.running) {
      const local = this.players.get('local');
      if (local) {
        const ctrl = this.input.poll(local.mesh.position);
        if (ctrl.dash && local.triggerDash()) Sound.dash();
        if (ctrl.swap) local.swapWeapon();
        local.update(dt, ctrl.move, ctrl.aim, this.arena.obstacles);
        if (ctrl.fire) this.fireWeapon(local);

        this.sceneMgr.followTarget(local.mesh.position);
        this.hud.update(local);

        this.net.broadcast({
          type: 'state',
          name: local.name,
          skinId: local.skin.id,
          weaponId: local.weapon.id,
          x: local.mesh.position.x,
          z: local.mesh.position.z,
          rot: local.mesh.rotation.y,
          hp: local.hp
        });
      }

      // KI-Bots aktualisieren
      const allPlayers = Array.from(this.players.values());
      for (const p of allPlayers) {
        if (p.isBot) {
          const ai = this.botAI.update(p, allPlayers);
          p.update(dt, ai.move, ai.aim, this.arena.obstacles);
          if (ai.fire) this.fireWeapon(p);
        }
      }

      // Projektile & Treffer
      for (let i = this.projectiles.length - 1; i >= 0; i--) {
        const b = this.projectiles[i];
        const alive = b.update(dt, this.arena.obstacles);
        if (!alive) {
          b.destroy();
          this.projectiles.splice(i, 1);
          continue;
        }

        for (const p of allPlayers) {
          if (p.id !== b.ownerId && b.mesh.position.distanceTo(p.mesh.position) < p.radius + 0.4) {
            p.hp -= b.damage;
            this.particles.spawnBurst(b.mesh.position, p.skin.color, 6);
            if (p.id === 'local') Sound.hit();

            if (p.hp <= 0) {
              const shooter = this.players.get(b.ownerId);
              if (shooter) shooter.score += 100;
              this.particles.spawnBurst(p.mesh.position, 0xffffff, 18);
              p.respawn();
            }

            b.destroy();
            this.projectiles.splice(i, 1);
            break;
          }
        }
      }

      // Power-Ups spawnen & einsammeln
      this.pickupTimer += dt;
      if (this.pickupTimer >= GAME_CONFIG.PICKUP_INTERVAL && this.pickups.length < 4) {
        this.pickupTimer = 0;
        this.pickups.push(new Pickup3D(this.sceneMgr.scene));
      }

      for (let i = this.pickups.length - 1; i >= 0; i--) {
        const pk = this.pickups[i];
        pk.update(dt);
        for (const p of allPlayers) {
          if (p.mesh.position.distanceTo(pk.mesh.position) < p.radius + 0.9) {
            if (pk.type === 'heal') p.hp = Math.min(GAME_CONFIG.MAX_HP, p.hp + 35);
            else p.score += 50;
            if (p.id === 'local') Sound.pickup();
            pk.destroy();
            this.pickups.splice(i, 1);
            break;
          }
        }
      }
    }

    this.particles.update(dt);
    this.sceneMgr.render();
  }
}

window.addEventListener('DOMContentLoaded', () => new CyberOrbitGame());