// 移動と視点。Three.js に頼らない（カメラへは main.js が うつす）。
import { CFG } from '../config.js';
import { resolve } from './collision.js';

export function createPlayer(start, colliders) {
  const P = CFG.player;
  const me = { x: start.x, y: 0, z: start.z, yaw: start.yaw, pitch: 0, vx: 0, vz: 0 };
  me.update = (dt, move, look) => {
    me.yaw -= look.x;
    me.pitch = Math.max(-P.maxPitch, Math.min(P.maxPitch, me.pitch - look.y));
    const s = Math.sin(me.yaw), c = Math.cos(me.yaw);
    const tx = (move.x * c - move.y * s) * P.speed, tz = (-move.x * s - move.y * c) * P.speed;
    const k = 1 - Math.exp(-P.accel * dt);
    me.vx += (tx - me.vx) * k; me.vz += (tz - me.vz) * k;
    const ox = me.x, oz = me.z;
    me.x += me.vx * dt; me.z += me.vz * dt;
    resolve(me, P.radius, colliders);
    // 壁に 当たった向きの いきおいは 消す
    if (dt > 0) { me.vx = (me.x - ox) / dt; me.vz = (me.z - oz) / dt; }
    const v = Math.hypot(me.vx, me.vz);
    if (v > P.speed) { me.vx *= P.speed / v; me.vz *= P.speed / v; }
  };
  return me;
}
