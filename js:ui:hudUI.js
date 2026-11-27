export class HudUI {
  constructor(onMenuClick) {
    this.hud = document.getElementById('hud');
    this.hp = document.getElementById('hudHp');
    this.score = document.getElementById('hudScore');
    this.weapon = document.getElementById('hudWeapon');
    this.roomTag = document.getElementById('roomDisplay');

    document.getElementById('btnBackMenu').onclick = onMenuClick;
  }

  show(visible, roomCode = '') {
    this.hud.classList.toggle('hidden', !visible);
    if (roomCode) {
      this.roomTag.textContent = `ONLINE RAUM-CODE: ${roomCode}`;
      this.roomTag.classList.remove('hidden');
    } else {
      this.roomTag.classList.add('hidden');
    }
  }

  update(player) {
    if (!player) return;
    this.hp.textContent = Math.max(0, Math.round(player.hp));
    this.score.textContent = player.score;
    this.weapon.textContent = player.weapon.name;
  }
}