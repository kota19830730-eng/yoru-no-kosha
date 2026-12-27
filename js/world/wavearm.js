// 「バイバイ」の うで：ひじを まげ、手のひらを 前に 見せて、ひじから 先を ふる。子ども（kid.js）と おばけの 女の子（figures.js）が つかう。
import * as THREE from 'three';

const { sin, cos, abs, max, min, PI } = Math, mix = (a, b, t) => a + (b - a) * t;
const frame = (a, n) => { const x = a.clone().normalize(), y = n.clone().addScaledVector(x, -n.dot(x)).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, x.clone().cross(y))); };
// s＝外がわ（-1・1）、a＝もとの うでの むき、palm＝もとの 手のひらの むき
export const limb = (s, a, palm) => ({ s, a, back: frame(a, palm).invert() });
// elbow・hand＝かたから ひじ・ひじから 手への むき（x は 外がわが ＋）、turn＝手のひらの むき（0 前・－ 体の がわ）→ [かた, ひじ] の 回し方
// ねじれは かたと ひじで 半分ずつ うけもつ（ひじだけだと 細く つぶれる）
export function bend({ s, a, back }, { elbow, hand, turn }) {
  const up = new THREE.Vector3(elbow[0] * s, elbow[1], elbow[2]).normalize(), fore = frame(new THREE.Vector3(hand[0] * s, hand[1], hand[2]), new THREE.Vector3(sin(turn) * s, 0, cos(turn))).multiply(back), q = new THREE.Quaternion().setFromUnitVectors(a, up), rel = q.clone().invert().multiply(fore);
  let k = 2 * Math.atan2(rel.x * a.x + rel.y * a.y + rel.z * a.z, rel.w); k = Math.atan2(sin(k), cos(k)) / 2; q.multiply(new THREE.Quaternion().setFromAxisAngle(a, k)); return [q, rel.copy(q).invert().multiply(fore)];
}
// u 0〜1（上げぐあい）と beat（ふる 調子）→ うでの むき。手は 体の 前を とおって 上がる（下 → 前 → 上）
// y＝{ elbow, hand 上げきった ときの むき, big ふりはば }
export function byePose(y, u, beat) {
  const on = max(0, u * 1.4 - 0.4), w = sin(beat) * on, lag = sin(beat - 0.7) * on, a = PI * u;
  return { w, lag, elbow: [mix(0.14, y.elbow[0], u) + w * 0.07, mix(-1, y.elbow[1], u) + abs(w) * 0.03, mix(0, y.elbow[2], u)], hand: [mix(0.1, y.hand[0], u) + w * y.big, -cos(a) * y.hand[1], y.hand[2] * u + sin(a) * 0.9], turn: lag * 0.3 - (1 - u) * PI / 2 };
}
export const smooth = t => { t = max(0, min(1, t)); return t * t * (3 - 2 * t); };
