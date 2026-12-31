import { Ctx, hash, lerp, mixRgb, rgbCss } from './draw';

/** Layered pixel clouds with a bright upper rim and a cooler underside.
 * Each run gives the left edge, height above the base, width and thickness.
 */
const CLOUD = [
  [-35, 4, 68, 3], [-30, 6, 60, 2], [-25, 9, 50, 3],
  [-22, 11, 20, 2], [-18, 12, 11, 1], [-10, 14, 27, 6],
  [-7, 17, 22, 3], [-4, 19, 16, 2], [0, 20, 8, 1],
  [15, 11, 8, 3], [21, 8, 8, 4], [29, 5, 6, 2],
  [-42, 2, 81, 2], [-48, 1, 5, 1], [38, 5, 6, 1],
];
const SHADOW = [
  [-38, 2, 68, 2], [-28, 4, 46, 2], [-24, 6, 15, 2], [-21, 8, 8, 2],
  [-14, 5, 20, 2], [-8, 8, 15, 3], [-6, 10, 10, 2],
  [12, 5, 12, 2], [-23, -1, 36, 1], [17, -1, 10, 1],
];
const RIM = [
  [-17, 12, 10, 1], [-10, 14, 4, 2], [-7, 17, 5, 3], [-4, 19, 16, 2],
  [0, 20, 8, 1], [8, 17, 7, 2], [12, 15, 3, 2], [15, 14, 2, 3],
  [17, 11, 6, 2], [22, 9, 3, 2], [25, 8, 4, 2], [29, 5, 6, 1],
  [28, 2, 11, 1], [-31, 6, 6, 1],
];

export function paintClouds(ctx: Ctx, width: number, ground: number, time: number, left: number, sky: number[], night: number) {
  const span = width + 140;
  const rim = rgbCss(mixRgb([255, 249, 212], [141, 173, 237], night));
  const light = rgbCss(mixRgb(sky, [255, 255, 255], lerp(0.8, 0.15, night)));
  const shade = rgbCss(mixRgb(sky, [219, 225, 255], lerp(0.56, 0.04, night)));
  for (let c = 0; c < 6; c++) {
    const drift = time * (1.2 + hash(c, 1, 70) * 2) - left * (0.05 + c * 0.012);
    const x = Math.round((((hash(c, 2, 70) * span + drift) % span) + span) % span) - 70;
    if (x < -60 || x > width + 60) continue;
    const y = Math.round(48 + hash(c, 3, 70) * ground * 0.4);
    const scale = 0.55 + hash(c, 4, 70) * 0.65;
    ctx.globalAlpha = 0.32 + 0.36 * scale;
    const draw = (runs: number[][], color: string) => {
      ctx.fillStyle = color;
      for (const [dx, dy, w, h] of runs) {
        const l = Math.round(dx * scale);
        const t = Math.round(dy * scale);
        ctx.fillRect(x + l, y - t, Math.round((dx + w) * scale) - l, Math.max(1, t - Math.round((dy - h) * scale)));
      }
    };
    draw(CLOUD, light);
    draw(SHADOW, shade);
    draw(RIM, rim);
  }
  ctx.globalAlpha = 1;
}

/** Build the stepped beam edges once per viewport size. */
export function lightRays(ground: number) {
  const path = new Path2D();
  for (const direction of [-1, 1]) {
    for (const [slope, spread] of [[0.26, 0.06], [0.42, 0.18], [0.66, 0.04], [1.05, 0.12]]) {
      for (let y = 16; y < ground; y += 2) {
        path.rect(direction * Math.round(y * slope), y, direction * Math.round(y * spread), 2);
      }
    }
  }
  return path;
}

/** Sunbeams fall across distant ridges but pass behind the nearest trees. */
export function paintLight(ctx: Ctx, path: Path2D, cx: number, cy: number, ground: number, night: number) {
  const color = mixRgb([255, 231, 153], [125, 180, 255], night);
  const reach = Math.max(120, ground - cy);
  const wash = ctx.createRadialGradient(cx, cy, 10, cx, cy, reach);
  wash.addColorStop(0, rgbCss(color, 0.34));
  wash.addColorStop(0.36, rgbCss(color, 0.12));
  wash.addColorStop(1, rgbCss(color, 0));
  ctx.fillStyle = wash;
  ctx.fillRect(cx - reach, cy - reach, reach * 2, reach * 2);

  const rays = ctx.createLinearGradient(0, 0, 0, ground - cy);
  rays.addColorStop(0, rgbCss(color, 0));
  rays.addColorStop(0.42, rgbCss(color, lerp(0.17, 0.08, night)));
  rays.addColorStop(1, rgbCss(color, 0));
  ctx.fillStyle = rays;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fill(path);
  ctx.restore();
}

/** Seeded motes stay in the same grove as the camera moves past. */
export function paintMotes(ctx: Ctx, left: number, ground: number, time: number, night: number) {
  const spacing = 22;
  for (let i = Math.floor(left / spacing); i <= Math.ceil((left + ctx.canvas.width) / spacing); i++) {
    const pulse = Math.sin(time * 1.6 + i * 3.7);
    const x = Math.round(i * spacing - left + 12 * hash(i, 1) + Math.sin(time + i) * 3);
    const y = Math.round(ground - 5 - hash(i, 2) * 52 + Math.sin(time * 0.7 + i) * 4);
    if (pulse <= 0) continue;
    ctx.fillStyle = '#ffef93';
    ctx.globalAlpha = pulse * (0.38 + night * 0.62);
    ctx.fillRect(x, y, 1, 1);
    if (night > 0) {
      ctx.globalAlpha = pulse * night * 0.18;
      ctx.fillRect(x - 1, y - 1, 3, 3);
      ctx.globalAlpha *= 0.35;
      ctx.fillRect(x - 2, y - 2, 5, 5);
    }
  }
  ctx.globalAlpha = 1;
}
