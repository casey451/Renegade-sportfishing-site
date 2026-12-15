// The code-drawn sea (BUILD-PLAN 8a). One WebGL2 canvas over the hero still draws only what moves: the water,
// the bow wave and wake, the hull's reflection. The boat and the sky stay in the still beneath it, at full
// sharpness, so the canvas can run at a fraction of the screen's pixels. The still was baked with this same
// shader at T0, and the sea starts from T0: the picture does not change when the canvas arrives, it begins to move.
// Loaded by hero.ts after first paint and idle, and only where motion is allowed. Every failure ends the same
// way: the canvas goes, the still stays.
import { FLOW, HULL, T0, type Geo, type Look } from '../data/sea';

const VERT = `#version 300 es
layout(location=0)in vec2 a;out vec2 U;void main(){U=vec2(a.x,-a.y)*.5+.5;gl_Position=vec4(a,0,1);}`;

// P[0] horizon, camera height, focal, aspect   P[1] waterline cubic   P[2] stem u, stern u, mid u, buffer height
// P[3] stern (world x,z), heading (x,z)        P[4] time, waves, hull length, flow
// P[5] sky at horizon, roughness               P[6] sky overhead, reflection     P[7] water colour, haze per metre
// P[8] sun direction, glitter                  P[9] sun colour, tightness        P[10] foam colour   P[11] haze colour
const FRAG = `#version 300 es
precision highp float;
uniform sampler2D S,M,N;uniform vec4 P[12];in vec2 U;out vec4 O;
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return texture(N,(i+f+.5)/128.).r;}
float fb(vec2 p){return vn(p)*.5+vn(mat2(1.6,1.2,-1.2,1.6)*p+7.)*.3+vn(mat2(-1.4,3.7,-3.7,-1.4)*p+3.)*.2;}
void main(){
float u=U.x,v=U.y,hz=P[0].x,H=P[0].y,F=P[0].z,t=P[4].x,L=P[4].z,dv=v-hz;
if(dv<=0.){O=vec4(0);return;}
float q=clamp(u,P[2].x,P[2].y)-P[2].z,W=P[1].x+q*(P[1].y+q*(P[1].z+q*P[1].w))+max(u-P[2].y,0.)*(P[1].y+q*(2.*P[1].z+3.*q*P[1].w));
float sea=textureLod(M,U,0.).r;
// the water plane under this pixel, in metres: x to the right, z away
float z=H*F/dv,x=(u-.5)*P[0].w*z/F;
vec2 Q=vec2(x,z),hd=P[3].zw,tc=-normalize(Q);
// Waves are laid out across (metres) and away (metres near the camera, easing into a logarithm far off). At this
// low angle a far wave is seen as a face standing up: on screen it is as tall as it is high, not as it is long,
// so the far sea is drawn as if every wave kept about a tenth of its length as height. Near the camera, where
// we look down on the water, this is the plain flat plane.
float pxx=z/(F*P[2].w),pz=pxx/(H/z+.1);
vec2 Pw=vec2(x,H*10.*log(1.+.1*z/H))+hd*vec2(1,.46)*P[4].w*t;
// A sum of sharpened sines, each pushed about by the ones before it. Only the waves that matter at this distance
// are walked: from about 900 pixels long down to the ones too small to draw, which fade out. Every wave has its
// own fixed heading and speed, so the band slides along the family without a seam.
float nf=max(log(6.2832/(900.*pxx)/.28)/log(1.45),0.),n0=floor(nf),k0=nf-n0;
vec2 p=Pw,g=vec2(0);float lost=.003,f=.28*pow(1.45,n0),hh=0.,N=P[4].y;
for(int j=0;j<18;j++){float fj=float(j),i=n0+fj;if(fj>=N)break;
float an=-1.4+(fract(sin(i*12.9898)*43758.5453)-.5)*1.5;vec2 d=vec2(cos(an),sin(an));
float ph=dot(d,p)*f-t*sqrt(9.81*f)+i*1.7,w=exp(sin(ph)-1.),dw=w*cos(ph);
float fp=f*(pz*abs(d.y)+pxx*abs(d.x)),lod=exp(-fp*fp*.7)*(j==0?1.-k0:1.)*(fj>N-1.5?k0:1.),sl=.1*(1.+exp(-max(i-nf,0.)*.45));
g+=d*dw*sl*lod;hh+=(w-.42)*lod/f*sl;lost+=sl*sl*.16*(1.-lod*lod);
p+=d*dw*(.14*lod/f);f*=1.45;}
g*=P[5].w;
float sg=sqrt(lost)*P[5].w;
vec2 s2=g-tc*sg*.9; // of the facets too small to see, the ones facing us are the ones we see
vec3 n=normalize(vec3(-s2.x,1.,-s2.y)),V=normalize(vec3(x,-H,z));
float c=clamp(max(H/z,.12)+dot(s2,-tc),0.,1.),fr=.02+.9*pow(1.-c,5.);
vec3 R=reflect(V,n);R.y=abs(R.y)+.003;R=normalize(R);
float sd=max(dot(R,P[8].xyz),0.);
vec3 sky=mix(P[5].rgb,P[6].rgb,pow(R.y,.3))+P[9].rgb*pow(sd,10.)*.22;
vec3 col=mix(P[7].rgb,sky,fr);
col+=P[9].rgb*P[8].w*(pow(sd,mix(P[9].w,P[9].w*.3,min(sg*9.,1.)))*(.6+.8*vn(Pw*9.+t)));
// the hull in the water: its mirror image about the waterline, pulled about by the waves
float bl=v-W;
if(bl>0.&&bl<.3){float rw=1.-smoothstep(.18,.3,bl);
vec2 r=vec2(u+g.x*(.004+bl*.6),W-bl*(1.+dot(g,-tc)*2.5));
float bm=textureLod(M,r,3.5+bl*60.).g*P[6].w*exp(-bl/.055)*rw;
col=mix(col,textureLod(S,r,4.5+bl*30.).rgb,bm*(.45+.55*fr));
col*=1.-.4*exp(-bl/.004)*textureLod(M,vec2(u,W-.006),1.).g;}
col=mix(col,P[11].rgb,1.-exp(-z*P[7].w));
// White water, measured along the hull: s metres aft of the stem, y metres above the waterline as seen (foam in
// front of the hull sits below that line). A band of broken water hugs the waterline, tallest at the stem where
// the bow wave stands, torn into lace going aft, with streaks trailing off it and the wake carrying on astern.
float s=(u-P[2].x)/(P[2].y-P[2].x)*L,zW=H*F/(W-hz),y=(W-v)*zW/F,sa=max(s,0.),sw=max(s-L,0.),fs=t*P[4].w;
// the wake astern, beyond the hull: churned water in the plane, between the two sides' tracks
vec2 rel=Q-P[3].xy;float ab=-dot(rel,hd),lt=dot(rel,vec2(-hd.y,hd.x));
float wk=smoothstep(0.,1.5,ab)*exp(-max(ab,0.)/22.)*smoothstep(-(5.6+.16*ab),-4.6,lt)*smoothstep(.2,-.6,lt)*step(P[2].y,u);
float ca=0.;vec3 cc=vec3(0);
// (all of this only near the hull and in the wake: most of the sea skips it)
if(y<1.5&&y>-4.5||wk>.002){
float pulse=.7+.6*vn(vec2(t*.45,3.));
float fwd=smoothstep(-1.5,.1,s),gone=exp(-sw/7.);
float ht=(.46*exp(-sa/2.2)*pulse+.13*exp(-sa/9.)+.07+.22*smoothstep(L-.5,L+1.5,s))*fwd*gone;
float dp=(.12+.22*smoothstep(0.,4.,sa))*fwd*gone;
float n1=fb(vec2(s*1.3-fs*.3,t*.5)),n2=fb(vec2(s*2.1-fs*.45,7.+t*.4));
float n3=fb(vec2(s*6.-fs*1.6,y*9.+t*.9)),n4=fb(vec2(s*11.-fs*3.,y*15.+t*1.6));
float top=ht*(.35+1.3*n1),bot=dp*(.4+1.2*n2);
float band=smoothstep(top,top*.55-.02,y)*smoothstep(-bot,-bot*.6+.02,y);
float thick=.62*exp(-sa/3.)+.2+.25*smoothstep(L-1.,L+1.,s);
ca=band*smoothstep(.6-thick,.78-thick,n3*.75+n4*.45);
// streaks left on the water beside and behind
float st=smoothstep(-bot-.12-1.5*smoothstep(0.,L,s)-.15*sw,-bot,y)*step(y,-bot*.5)*fwd*exp(-sw/16.)*(.25+.75*smoothstep(1.,7.,sa));
ca=max(ca,st*smoothstep(.57,.72,fb(vec2(s*.9-fs*.2,y*13.+2.))+n4*.12)*.8);
ca=max(ca,smoothstep(1.-wk*1.1,1.25-wk*1.1,fb(Pw*vec2(1.6,2.2))+n4*.2)*.9);
// between the white, the water is full of air: pale, never the open sea's dark blue
col=mix(col,P[10].rgb*vec3(.42,.66,.78),max(band*.85,wk*.55));
cc=P[10].rgb*(.72+.22*n4+.12*n3)*mix(vec3(.8,.88,.97),vec3(1),smoothstep(-.2,.15,y));
}
O=vec4(mix(col*sea,cc,ca),sea+(1.-sea)*ca);}`;

export interface Sea {
  /** Start or stop the animation (off screen, hidden tab, the visitor's pause). */
  run(on: boolean): void;
  /** Change the light (the hour or the weather moved on). */
  look(look: Look): void;
  /** Draw one frame at time t (seconds). */
  draw(t: number): void;
  /** Re-measure the canvas (the hero changed size). */
  fit(): void;
  stop(): void;
}

export interface SeaOptions {
  canvas: HTMLCanvasElement;
  /** The still under the canvas, already decoded (the reflection is read from it). */
  still: TexImageSource;
  /** The matte: R = sea, G = boat. */
  matte: TexImageSource;
  geo: Geo;
  look: Look;
  /** Lab and bake: no adapting, no giving up; `scale` is buffer pixels per CSS pixel. */
  fixed?: { scale: number; waves: number };
  /** Called once, after the first frame is on the canvas. */
  ready: (first: true) => void;
  /** Called once when the canvas can no longer keep up or the context is lost: the caller removes it. */
  quit: () => void;
}

const RAD = Math.PI / 180;

export function startSea({ canvas, still, matte, geo, look, fixed, ready: shown, quit }: SeaOptions): Sea | undefined {
  // A software renderer (no usable GPU) is refused outright: it would draw, slowly, on the processor the page needs.
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: 'low-power',
    preserveDrawingBuffer: !!fixed,
    failIfMajorPerformanceCaveat: !fixed,
  });
  if (!gl) return;
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  if (!fixed && /swiftshader|llvmpipe|software|basic render/i.test(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER))) return;
  const shader = (type: number, source: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, source);
    gl.compileShader(s);
    return s;
  };
  const program = gl.createProgram()!;
  gl.attachShader(program, shader(gl.VERTEX_SHADER, VERT));
  gl.attachShader(program, shader(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(program);

  const texture = (unit: number, source: TexImageSource | Uint8Array, repeat = false) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    if (source instanceof Uint8Array) gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 128, 128, 0, gl.RED, gl.UNSIGNED_BYTE, source);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    const wrap = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, repeat ? gl.LINEAR : gl.LINEAR_MIPMAP_LINEAR);
    if (!repeat) gl.generateMipmap(gl.TEXTURE_2D);
  };
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  texture(0, still);
  texture(1, matte);
  // Noise: 128 × 128 from a fixed seed, so the bake and every phone draw the same sea.
  const noise = new Uint8Array(16384);
  for (let i = 0, s = 9; i < 16384; i++) noise[i] = (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) >>> 24;
  texture(2, noise, true);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  // The hull in the water plane: the stern from its place on the plate, the bow one hull length along the heading.
  const [camH, focal] = geo.cam;
  const { u0, u1, mid, c } = geo.water;
  const dq = u1 - mid;
  const vStern = c[0] + dq * (c[1] + dq * (c[2] + dq * c[3]));
  const zStern = (camH * focal) / (vStern - geo.horizon);
  const P = new Float32Array(48);
  P.set([geo.horizon, camH, focal, geo.aspect, ...c, u0, u1, mid, 0]);
  P.set([((u1 - 0.5) * geo.aspect * zStern) / focal, zStern, -Math.cos(geo.heading * RAD), -Math.sin(geo.heading * RAD), 0, 0, HULL, FLOW], 12);
  const setLook = (l: Look) => {
    const [az, alt] = l.sun;
    P.set([...l.skyH, l.rough, ...l.skyZ, l.refl, ...l.deep, l.hazeK], 20);
    P.set([Math.sin(az * RAD) * Math.cos(alt * RAD), Math.sin(alt * RAD), Math.cos(az * RAD) * Math.cos(alt * RAD), l.glit, ...l.sunC, l.shin, ...l.foam, 0, ...l.haze, 0], 32);
  };
  setLook(look);

  let ready = false;
  let drawn = false;
  let uniforms: WebGLUniformLocation | null = null;
  let scale = fixed?.scale ?? 1;
  let waves = fixed?.waves ?? 14;
  let bufH = 0;
  let scissor = [0, 0, 0, 0];

  /** Sizes the buffer to the plate as drawn (cover-fitted by CSS) and finds the part of the sea that is on screen. */
  const fit = () => {
    const boxW = canvas.clientWidth;
    const boxH = canvas.clientHeight;
    if (!boxW || !boxH) return;
    const coverH = Math.max(boxH, boxW / geo.aspect);
    const coverW = coverH * geo.aspect;
    const [px, py] = getComputedStyle(canvas).objectPosition.split(' ').map((n) => parseFloat(n) / 100);
    const left = ((coverW - boxW) * px) / coverW;
    const top = Math.max(((coverH - boxH) * py) / coverH, geo.horizon - 0.002);
    const bottom = ((coverH - boxH) * py + boxH) / coverH;
    let k = scale;
    if (!fixed) {
      // Buffer pixels per CSS pixel: never above 1.5 however dense the screen, and never more than about 520,000 drawn pixels.
      k *= Math.min(devicePixelRatio, 1.5);
      k = Math.min(k, Math.sqrt(52e4 / (boxW * (bottom - top) * coverH)));
    }
    const h = Math.round(coverH * k);
    const w = Math.round(h * geo.aspect);
    if (h !== bufH) {
      bufH = canvas.height = h;
      canvas.width = w;
      gl.viewport(0, 0, w, h);
    }
    P[11] = h;
    scissor = [Math.floor(left * w), Math.floor((1 - bottom) * h), Math.ceil((boxW / coverW) * w) + 1, Math.ceil((bottom - top) * h) + 1];
  };

  const draw = (t: number) => {
    if (!ready) {
      // linking runs off the main thread where the browser can; ask only when it says the program is done
      const ext = gl.getExtension('KHR_parallel_shader_compile');
      if (ext && !fixed && !gl.getProgramParameter(program, ext.COMPLETION_STATUS_KHR)) return false;
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return end(), false;
      gl.useProgram(program);
      'SMN'.split('').forEach((name, i) => gl.uniform1i(gl.getUniformLocation(program, name), i));
      uniforms = gl.getUniformLocation(program, 'P');
      gl.enable(gl.SCISSOR_TEST);
      ready = true;
      fit();
    }
    P[16] = t;
    P[17] = waves;
    gl.uniform4fv(uniforms, P);
    gl.scissor(scissor[0], scissor[1], scissor[2], scissor[3]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!drawn) shown((drawn = true));
    return true;
  };

  let frame = 0;
  let on = false;
  let dead = false;
  let last = 0;
  let clock = T0; // the sea's own time: stops when it is paused, so it never jumps
  let slow = 0; // smoothed frame time, ms
  let count = 0;
  let skip = false; // half rate: every other frame
  let odd = false;
  let crawl = 0; // frames in a row slower than 90 ms

  const end = () => {
    if (dead) return;
    dead = true;
    cancelAnimationFrame(frame);
    quit();
  };

  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    const dt = Math.min(now - last, 100);
    last = now;
    if (skip && (odd = !odd)) return;
    clock += (skip ? dt * 2 : dt) / 1000;
    if (!draw(clock) || fixed) return;
    // Keep up or step down: smaller buffer, then fewer waves, then half rate; if even that stutters, give the still back.
    slow += (dt - slow) * 0.1;
    if (dt > 90 ? ++crawl > 2 : (crawl = 0)) return end(); // not a phone that is a little slow: something that cannot do this at all
    if (++count < 40) return;
    if (slow > 21) {
      count = 0;
      slow = 16;
      if (scale > 0.55) scale *= 0.78;
      else if (waves > 10) waves = 10;
      else if (!skip) skip = true;
      else return end();
      fit();
    }
  };

  canvas.addEventListener('webglcontextlost', end);

  return {
    run(next) {
      if (dead || next === on) return;
      on = next;
      cancelAnimationFrame(frame);
      if (on) {
        last = performance.now();
        count = 0;
        frame = requestAnimationFrame(tick);
      }
    },
    look: setLook,
    draw,
    fit,
    stop() {
      dead = true;
      cancelAnimationFrame(frame);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
