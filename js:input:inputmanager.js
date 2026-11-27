import { KeyboardMouseInput } from './keyboardMouse.js';
import { TouchControls } from './touchControls.js';

export class InputManager {
  constructor(camera) {
    this.km = new KeyboardMouseInput(camera);
    this.touch = new TouchControls();
    this.isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  }

  enableTouchUI(show) {
    const layer = document.getElementById('touchLayer');
    if (show && this.isTouchDevice) layer.classList.remove('hidden');
    else layer.classList.add('hidden');
  }

  poll(playerPos) {
    const move = this.touch.moveVec.lengthSq() > 0.01 ? this.touch.moveVec : this.km.getMoveVector();
    const aim = this.touch.aimVec.lengthSq() > 0.01 ? this.touch.aimVec.clone().normalize() : this.km.getAimDirection(playerPos);
    const fire = this.touch.firing || this.km.firing;

    const dash = this.touch.dashPressed || this.km.dashPressed;
    this.touch.dashPressed = false;
    this.km.dashPressed = false;

    const swap = this.touch.swapPressed || this.km.swapPressed;
    this.touch.swapPressed = false;
    this.km.swapPressed = false;

    return { move, aim, fire, dash, swap };
  }
}