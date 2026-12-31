import { renderPortrait } from './SurveyorPortrait';
import type { CharacterLook } from './veinMasterSystem';

export interface VeinMaster2DOptions {
  label?: string;
}

export class VeinMaster2D {
  private container: HTMLElement;
  private look: CharacterLook;
  private facingRight = true;
  private disposed = false;
  private label: string;
  constructor(container: HTMLElement, look: CharacterLook, opts?: VeinMaster2DOptions) {
    this.container = container;
    this.look = { ...look };
    this.label = opts?.label || '探脉长 2D 角色预览';
    this.render();
  }

  public updateLook(look: CharacterLook) {
    if (this.disposed) return;
    if (JSON.stringify(this.look) === JSON.stringify(look)) return;
    this.look = { ...look };
    this.render();
  }

  public flipFacing() {
    if (this.disposed) return;
    this.facingRight = !this.facingRight;
    this.render();
  }

  public dispose() {
    this.disposed = true;
    this.container.innerHTML = '';
  }

  private render() {
    renderPortrait(this.container, this.look, this.facingRight, this.label);
  }
}
