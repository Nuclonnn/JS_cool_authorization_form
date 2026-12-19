export interface Credentials {
  email: string;
  password: string;
}

export type ValidationField = 'email' | 'password';

export type ValidationResult =
  { ok: true; credentials: Credentials } | { ok: false; field: ValidationField; message: string };

export interface StorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface SnowFlake {
  isCrystal: boolean;
  x: number;
  y: number;
  size: number;
  speedY: number;
  drift: number;
  wobble: number;
  angle: number;
  spin: number;
  alpha: number;
}

export interface BulbColor {
  id: string;
  core: string;
  mid: string;
  edge: string;
  glow: string;
}

export interface Point2D {
  x: number;
  y: number;
}

export type CatFrameName = 'idle' | 'walk1' | 'walk2' | 'fix1' | 'fix2';

export interface CatSpriteController {
  setIdle(): void;
  startWalk(): void;
  startFix(): void;
}
