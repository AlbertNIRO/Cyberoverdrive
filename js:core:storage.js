const KEY = 'cyber_orbit_3d_prefs';

export const Storage = {
  load() {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || {
        name: 'NovaPilot',
        skinId: 'cyber_cyan',
        weaponId: 'pulsar'
      };
    } catch {
      return { name: 'NovaPilot', skinId: 'cyber_cyan', weaponId: 'pulsar' };
    }
  },
  save(data) {
    localStorage.setItem(KEY, JSON.stringify(data));
  }
};