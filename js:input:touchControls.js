import * as THREE from 'three';

export class TouchControls {
  constructor() {
    this.moveVec = new THREE.Vector2();
    this.aimVec = new THREE.Vector2();
    this.firing = false;
    this.dashPressed = false;
    this.swapPressed = false;

    this.bindStick('leftPad', 'leftNub', (vec) => {
      this.moveVec.copy(vec);
    });

    this.bindStick('rightPad', 'rightNub', (vec, active) => {
      this.aimVec.copy(vec);
      this.firing = active && vec.length() > 0.2;
    });

    document.getElementById('touchDash').addEventListener('touchstart', (e) => {
      e.preventDefault();
      this.dashPressed = true;
    });

    document.getElementById('touchSwap').addEventListener('touchstart', (e) => {
      e.preventDefault();
      this.swapPressed = true;
    });
  }

  bindStick(padId, nubId, callback) {
    const pad = document.getElementById(padId);
    const nub = document.getElementById(nubId);
    let touchId = null;
    const maxR = 42;

    pad.addEventListener('touchstart', (e) => {
      e.preventDefault();
      const t = e.changedTouches[0];
      touchId = t.identifier;
    });

    pad.addEventListener('touchmove', (e) => {
      e.preventDefault();
      for (const t of e.changedTouches) {
        if (t.identifier === touchId) {
          const rect = pad.getBoundingClientRect();
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height / 2;
          let dx = t.clientX - cx;
          let dy = t.clientY - cy;
          const dist = Math.hypot(dx, dy);
          if (dist > maxR) {
            dx = (dx / dist) * maxR;
            dy = (dy / dist) * maxR;
          }
          nub.style.transform = `translate(${dx}px, ${dy}px)`;
          callback(new THREE.Vector2(dx / maxR, dy / maxR), true);
        }
      }
    });

    const reset = (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier === touchId) {
          touchId = null;
          nub.style.transform = 'translate(0px, 0px)';
          callback(new THREE.Vector2(0, 0), false);
        }
      }
    };

    pad.addEventListener('touchend', reset);
    pad.addEventListener('touchcancel', reset);
  }
}