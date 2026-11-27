import { SKINS } from '../config/skins.js';
import { WEAPONS } from '../config/weapons.js';
import { Storage } from '../core/storage.js';

export class MenuUI {
  constructor(callbacks) {
    this.prefs = Storage.load();
    this.callbacks = callbacks;
    this.overlay = document.getElementById('menuOverlay');
    this.nameInput = document.getElementById('nameInput');
    this.nameInput.value = this.prefs.name;

    this.renderCards('skinGrid', SKINS, this.prefs.skinId, (id) => {
      this.prefs.skinId = id;
      this.saveAndRefresh();
    });

    this.renderCards('weaponGrid', WEAPONS, this.prefs.weaponId, (id) => {
      this.prefs.weaponId = id;
      this.saveAndRefresh();
    });

    document.getElementById('btnSolo').onclick = () => this.triggerStart('solo');
    document.getElementById('btnHost').onclick = () => this.triggerStart('host');
    document.getElementById('btnJoin').onclick = () => {
      const code = document.getElementById('roomCodeInput').value;
      if (code) this.triggerStart('join', code);
    };
  }

  renderCards(containerId, items, activeId, onSelect) {
    const el = document.getElementById(containerId);
    el.innerHTML = '';
    items.forEach(item => {
      const card = document.createElement('div');
      card.className = 'opt-card' + (item.id === activeId ? ' active' : '');
      card.innerHTML = `<div class="opt-title">${item.name}</div><div class="opt-sub">${item.desc}</div>`;
      card.onclick = () => onSelect(item.id);
      el.appendChild(card);
    });
  }

  saveAndRefresh() {
    this.prefs.name = this.nameInput.value.trim() || 'NovaPilot';
    Storage.save(this.prefs);
    this.renderCards('skinGrid', SKINS, this.prefs.skinId, (id) => { this.prefs.skinId = id; this.saveAndRefresh(); });
    this.renderCards('weaponGrid', WEAPONS, this.prefs.weaponId, (id) => { this.prefs.weaponId = id; this.saveAndRefresh(); });
  }

  triggerStart(mode, roomCode = '') {
    this.saveAndRefresh();
    this.callbacks.onStart(mode, this.prefs, roomCode);
  }

  setStatus(msg) {
    document.getElementById('statusMsg').textContent = msg;
  }

  show(visible) {
    this.overlay.classList.toggle('hidden', !visible);
  }
}