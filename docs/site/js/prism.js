/* LinguaHub — стеклянная призма на WebGL (raymarching, дисперсия по каналам RGB).
   Призма преломляет огромное слово «LinguaHub» и сетку за собой.
   Без WebGL возвращает null — страница показывает обычный HTML-заголовок. */

const VS = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
const FS = `precision highp float;
uniform vec2 uRes;uniform float uTime,uScroll,uDark;uniform vec2 uMouse;uniform sampler2D uTex;
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float sdTri(vec3 p,vec2 h){vec3 q=abs(p);return max(q.z-h.y,max(q.x*.866025+p.y*.5,-p.y)-h.x*.5);}
vec3 tf(vec3 p){
  p.y+=.05-uScroll*.3;
  p.xz*=rot(sin(uTime*.23)*.62+uMouse.x*.5+uScroll*3.4);
  p.yz*=rot(.2+uMouse.y*.28+sin(uTime*.31)*.09);
  p.xy*=rot(sin(uTime*.17)*.06);
  return p;}
float map(vec3 p){return sdTri(tf(p),vec2(.86,.24))-.04;}
vec3 nrm(vec3 p){vec2 e=vec2(.0015,0.);return normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx)));}
vec3 bg(vec2 uv){
  vec3 base=mix(vec3(.957,.957,.968),vec3(.028,.03,.05),uDark);
  vec3 ink=mix(vec3(.06,.06,.1),vec3(.95,.95,1.),uDark);
  vec2 px=uv*uRes;float cell=uRes.y/8.;
  vec2 g=abs(fract(px/cell+.5)-.5)*cell;
  float grid=1.-smoothstep(0.,1.2,min(g.x,g.y));
  vec2 c=uv-vec2(.5,.52);c.x*=uRes.x/uRes.y;
  float stripes=step(.5,fract((c.x*.7+c.y)*14.))*smoothstep(.62,.18,length(c));
  vec3 col=base+mix(-.035,.05,uDark)*grid+mix(-.05,.045,uDark)*stripes;
  float t=texture2D(uTex,uv).a;
  return mix(col,ink,t);}
void main(){
  vec2 uv=gl_FragCoord.xy/uRes;
  vec2 q=(gl_FragCoord.xy-.5*uRes)/uRes.y;
  float zoom=mix(1.,1.18,uScroll);
  float back=max(1.,1.25*uRes.y/uRes.x);
  vec3 ro=vec3(0.,0.,3.4*back/zoom),rd=normalize(vec3(q,-1.55));
  float t=0.,d=1.;
  for(int i=0;i<84;i++){d=map(ro+rd*t);if(d<.0012||t>7.)break;t+=d;}
  vec3 col=bg(uv);
  if(d<.0012){
    vec3 p=ro+rd*t,n=nrm(p);
    float ci=dot(rd,n),fr=pow(1.+ci,3.);
    vec3 refr=vec3(0.);
    for(int k=0;k<3;k++){
      float eta=1./(1.42+.07*float(k));
      vec3 r=refract(rd,n,eta);
      vec2 off=r.xy*(.2+.06*float(k))+n.xy*.05;
      vec3 s=bg(uv+off);
      if(k==0)refr.r=s.r;else if(k==1)refr.g=s.g;else refr.b=s.b;}
    vec3 irid=.5+.5*cos(6.28318*(vec3(0.,.33,.67)+dot(n,vec3(.35,.55,.8))*1.4+uTime*.04));
    col=refr*mix(vec3(1.),irid,mix(.42,.3,uDark));
    col=mix(col,col*.82,1.-uDark);
    vec3 rf=reflect(rd,n);
    float env=smoothstep(.1,1.,rf.y)*.55+pow(max(0.,sin(rf.x*11.+uTime*.3)),24.)*.5;
    col+=env*fr*mix(.55,1.,uDark);
    vec3 L=normalize(vec3(-.45,.8,.6));
    col+=pow(max(dot(reflect(-L,n),-rd),0.),48.)*.9;
    col+=pow(1.-abs(ci),7.)*mix(.25,.6,uDark);}
  float v=smoothstep(1.25,.25,length(q));
  col*=mix(1.,mix(.82,1.,v),uDark);
  gl_FragColor=vec4(col,1.);}`;

export function mountPrism(canvas, { dark = true, reduced = false } = {}) {
  let gl;
  try { gl = canvas.getContext('webgl', { antialias: false, premultipliedAlpha: false, powerPreference: 'high-performance' }); } catch (e) { gl = null; }
  if (!gl) return null;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; } return s; };
  const v = sh(gl.VERTEX_SHADER, VS), f = sh(gl.FRAGMENT_SHADER, FS);
  if (!v || !f) return null;
  const pr = gl.createProgram(); gl.attachShader(pr, v); gl.attachShader(pr, f); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(pr, n);
  const uRes = U('uRes'), uTime = U('uTime'), uScroll = U('uScroll'), uDark = U('uDark'), uMouse = U('uMouse');
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.uniform1i(U('uTex'), 0);

  const txt = document.createElement('canvas');
  let W = 0, H = 0, scroll = 0, isDark = dark ? 1 : 0, mx = 0, my = 0, tmx = 0, tmy = 0, raf = 0, visible = true, t0 = performance.now();

  function drawText() {
    txt.width = W; txt.height = H;
    const x = txt.getContext('2d');
    x.clearRect(0, 0, W, H);
    x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
    const narrow = W / H < .85;
    const lines = narrow ? ['Lingua', 'Hub'] : ['LinguaHub'];
    let size = H * (narrow ? .2 : .3);
    const font = s => `800 ${s}px Unbounded, "Arial Black", sans-serif`;
    x.font = font(size);
    const widest = Math.max(...lines.map(l => x.measureText(l).width));
    size = Math.min(size, size * (W * .9) / widest);
    x.font = font(size);
    const lh = size * .98, y0 = H * (narrow ? .4 : .42) - (lines.length - 1) * lh / 2;
    lines.forEach((l, i) => x.fillText(l, W / 2, y0 + i * lh));
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, txt);
  }
  function resize() {
    const r = canvas.getBoundingClientRect();
    const big = r.width * r.height > 1.6e6;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5) * (big ? .62 : .8);
    const nw = Math.max(2, Math.round(r.width * dpr)), nh = Math.max(2, Math.round(r.height * dpr));
    if (nw === W && nh === H) return;
    W = canvas.width = nw; H = canvas.height = nh;
    gl.viewport(0, 0, W, H);
    drawText();
    frame();
  }
  function frame() {
    mx += (tmx - mx) * .06; my += (tmy - my) * .06;
    gl.uniform2f(uRes, W, H);
    gl.uniform1f(uTime, reduced ? 4 : (performance.now() - t0) / 1000);
    gl.uniform1f(uScroll, scroll);
    gl.uniform1f(uDark, isDark);
    gl.uniform2f(uMouse, mx, my);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function loop() { raf = 0; if (!visible || document.hidden) return; frame(); if (!reduced) raf = requestAnimationFrame(loop); }
  const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };

  const onMove = e => { tmx = (e.clientX / innerWidth - .5) * 2; tmy = (e.clientY / innerHeight - .5) * 2; if (reduced) { mx = tmx; my = tmy; frame(); } };
  const ro = new ResizeObserver(resize); ro.observe(canvas);
  const io = new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) kick(); }); io.observe(canvas);
  addEventListener('pointermove', onMove, { passive: true });
  const onVis = () => { if (!document.hidden) kick(); };
  document.addEventListener('visibilitychange', onVis);
  if (document.fonts) document.fonts.ready.then(() => { if (W) { drawText(); frame(); } });
  resize(); kick();

  return {
    setScroll(p) { scroll = p; if (reduced) frame(); },
    setDark(d) { isDark = d ? 1 : 0; frame(); },
    destroy() { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); removeEventListener('pointermove', onMove); document.removeEventListener('visibilitychange', onVis); const lose = gl.getExtension('WEBGL_lose_context'); lose && lose.loseContext(); },
  };
}
