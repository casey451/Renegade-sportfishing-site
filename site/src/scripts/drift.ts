// The water's shimmer on the hero (Version 52, Dec 18). THE FALLBACK since the Version 52 loops (Dec 18, evening):
// hero.ts makes it only where there is no loop (a build without clips, a loop that cannot load or decode), over
// the loop's poster; never under a loop. Without a loop a still sea looks frozen. This draws the
// open water of that same picture again, a few thousandths of its height out of place and moving, so the ripples
// and the hull's reflection shimmer. Rules:
//   - Only water moves. Where the water is comes from a mask made from the rendering (public/hero/water-l.v52.webp,
//     scripts/v52/make_v52.py): white is open water; the sky, the far shore and the boat are black, with a clear
//     margin round the hull. The boat, her lettering and her antennas are never redrawn: under the mask's black
//     the canvas is empty and the picture itself shows.
//   - No new pixels: every pixel drawn is the picture's own, taken from a hair's breadth away. Nothing is added.
//   - Small: at most 0.45% of the picture's height at the bottom edge, falling to nothing at the horizon and at
//     the hull. It should be felt, not seen.
// The frame's slight rocking is CSS (the `sway` effect, motion.css). Both stop with the pause button, off screen,
// in a hidden tab, and never start by themselves under reduced motion, Save-Data or a slow link (hero.ts).
// WebGL 1; no WebGL, a lost context or a device that cannot keep up: the canvas goes and the still stays.

/** Where the water is on the plate: the horizon, as a fraction of the picture's height (make_v52.py HORIZON). */
const HZ = 0.655;
const ASPECT = 16 / 9;
const MASK = '/hero/water-l.v52.webp';

const VERT = `attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}`;
// v: 0..1 across the band (x) and down it (y, 0 = horizon). Two layers of soft noise cross each other; near the
// horizon the ripples are finer and move less (perspective). d: how far the pixel is taken from.
const FRAG = `precision mediump float;
varying vec2 v;uniform sampler2D pic,mask;uniform float t,hz;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
void main(){
vec2 uv=vec2(v.x,hz+v.y*(1.-hz));
float m=texture2D(mask,uv).r;
if(m<.004){gl_FragColor=vec4(0.);return;}
float z=1./(v.y+.12);
vec2 q=vec2(v.x*9.*z,v.y*26.*z);
float a=n(q+vec2(t*.21,t*.34))+.5*n(q*2.3+vec2(-t*.3,t*.52));
float b=n(q*1.4+vec2(t*.17,-t*.27)+7.3);
float k=m*m*(.18+.82*v.y);
vec2 d=vec2((b-.5)*.0016,(a-.75)*.0045)*k;
float m2=texture2D(mask,uv+d).r;
vec3 c=texture2D(pic,uv+d*step(.5,m2)).rgb;
c*=1.+(a-.75)*.07*k;
gl_FragColor=vec4(c*m,m);}`;

export interface Drift {
  /** May it move now (hero.ts: wanted, on screen, tab visible). */
  run(on: boolean): void;
  /** The panel or the picture's placement changed. */
  fit(): void;
  /** The picture is being swapped (day into night): fade out, take the new picture's pixels, fade in. */
  refresh(): void;
  /** Something is on screen and able to move. */
  readonly ok: boolean;
}

export function startDrift(media: HTMLElement, still: HTMLImageElement, lab = false): Drift | undefined {
  const canvas = document.createElement('canvas');
  canvas.className = 'hero__water';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.position = 'absolute';
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
  if (!gl) return;
  const sh = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(prog, 0, 'p');
  gl.vertexAttribPointer(gl.getAttribLocation(prog, 'p'), 2, gl.FLOAT, false, 0, 0);
  const uT = gl.getUniformLocation(prog, 't');
  gl.uniform1f(gl.getUniformLocation(prog, 'hz'), HZ);
  gl.uniform1i(gl.getUniformLocation(prog, 'pic'), 0);
  gl.uniform1i(gl.getUniformLocation(prog, 'mask'), 1);
  const texture = (unit: number, source: TexImageSource) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const [k, val] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]])
      gl.texParameteri(gl.TEXTURE_2D, k, val);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, source);
  };

  let ok = false; // both textures are in
  let dead = false;
  let wanted = false;
  let raf = 0;
  let last = 0;
  let clock = 0; // seconds of shimmer shown: it stops and picks up where it was
  let slow = 0;

  const quit = () => {
    dead = true;
    ok = false;
    cancelAnimationFrame(raf);
    canvas.remove();
  };
  canvas.addEventListener('webglcontextlost', quit);

  const draw = (now: number) => {
    raf = requestAnimationFrame(draw);
    const dt = now - last;
    if (dt < 30) return; // about 30 frames a second: water this slow needs no more
    last = now;
    if (dt < 250) {
      clock += dt / 1000;
      // a device that cannot hold 15 frames a second for two seconds gets the still back
      slow = dt > 66 ? slow + 1 : 0;
      if (slow > 30 && !lab) return quit();
    }
    gl.uniform1f(uT, clock);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    canvas.classList.add('is-on');
  };
  const go = () => {
    cancelAnimationFrame(raf);
    raf = 0;
    if (ok && wanted && !dead) raf = requestAnimationFrame(draw);
  };

  const fit = () => {
    const W = media.clientWidth;
    const H = media.clientHeight;
    if (!W || !H || dead) return;
    // the plate's own box, as the browser draws the picture (cover, object-position)
    const [px, py] = getComputedStyle(still).objectPosition.split(' ').map((val) => parseFloat(val) / 100);
    const ph = Math.max(H, W / ASPECT);
    const pw = ph * ASPECT;
    const left = (W - pw) * (Number.isFinite(px) ? px : 0.5);
    const top = (H - ph) * (Number.isFinite(py) ? py : 0.5);
    Object.assign(canvas.style, { left: `${left}px`, top: `${top + HZ * ph}px`, width: `${pw}px`, height: `${(1 - HZ) * ph}px` });
    const scale = Math.min(Math.min(devicePixelRatio || 1, 1.5), 1600 / pw);
    const w = Math.round(pw * scale);
    const h = Math.round((1 - HZ) * ph * scale);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
      if (ok) {
        gl.uniform1f(uT, clock);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); // a resized canvas is blank until drawn
      }
    }
  };

  /** The picture's own pixels, once it is in. */
  let turn = 0;
  const take = async () => {
    const mine = ++turn;
    ok = false;
    try {
      if (!still.complete || !still.naturalWidth) await new Promise((yes, no) => (still.addEventListener('load', yes, { once: true }), still.addEventListener('error', no, { once: true })));
      await still.decode?.().catch(() => {});
      if (mine !== turn || dead) return;
      texture(0, still);
      ok = true;
      fit();
      go();
    } catch {
      if (mine === turn) quit();
    }
  };

  const mask = new Image();
  mask.decoding = 'async';
  mask.onload = () => {
    if (dead) return;
    texture(1, mask);
    media.querySelector('picture')!.after(canvas); // over the picture, under the weather layers
    fit(); // in its place over the water from the first moment, before it has anything to show
    void take();
  };
  mask.onerror = quit;
  mask.src = MASK;

  return {
    run(on) {
      wanted = on;
      go();
    },
    fit,
    refresh() {
      canvas.classList.remove('is-on'); // 900 ms out (hero.css); the new picture's water comes in when it has loaded
      cancelAnimationFrame(raf);
      raf = 0;
      ok = false;
      setTimeout(() => void take(), 1900); // after hero.ts's cross-fade of the two pictures
    },
    get ok() {
      return ok && !dead;
    },
  };
}
