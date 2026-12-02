/* LinguaHub — первый экран на WebGL: слово «LinguaHub» среди звёзд, курсор — фонарик.
   Тёмная тема: экран в темноте, под лучом плоский белый текст проявляется полностью.
   Светлая тема — зеркально: белый текст на светлом фоне, чёрный луч затемняет фон вокруг
   курсора, и под ним проявляется белая надпись.
   Свет стоит там, куда смотрит курсор, и никуда сам не уходит.
   Если браузер забрал у вкладки WebGL (вкладка долго была в фоне), всё восстанавливается само.
   Без WebGL возвращает null — страница показывает HTML-заголовок. */

const VS = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
const FS = `precision highp float;
uniform vec2 uRes,uLight,uPar;uniform float uTime,uDark,uRad,uOn;uniform sampler2D uTex,uBlur;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
/* слой звёзд: в каждой клетке одна звезда со своим размером и ритмом мерцания */
float stars(vec2 p,float scale,float keep,float px){
  vec2 sc=p*scale,id=floor(sc),f=fract(sc)-.5;
  float h=hash(id);
  vec2 o=vec2(hash(id+3.1),hash(id+7.7))-.5;
  float d=length(f-o*.7)/scale;
  float sz=(.6+1.6*h)*px;
  float tw=.55+.45*sin(uTime*(.5+h*1.8)+h*40.);
  float core=smoothstep(sz,sz*.25,d);
  float halo=smoothstep(sz*4.,0.,d)*.18;
  return (core+halo)*step(keep,h)*tw*(.4+.6*h);}
void main(){
  vec2 uv=gl_FragCoord.xy/uRes;
  float asp=uRes.x/uRes.y,px=1./uRes.y;
  vec2 p=vec2(uv.x*asp,uv.y);
  float r=length((uv-uLight)*vec2(asp,1.));
  float beam=smoothstep(uRad,uRad*.2,r)*uOn;           /* 1 в центре луча, 0 за краем */
  float pool=exp(-r*r/(uRad*uRad*2.4))*uOn;           /* мягкое пятно света вокруг */
  float t=texture2D(uTex,uv).a;
  float b=texture2D(uBlur,uv).a;
  float near=.5+1.6*smoothstep(0.,.3,b);
  float sr=(stars(p+uPar*.006,110.,.80,px)*.9+stars(p*.7+uPar*.012+3.1,62.,.86,px)*1.1+stars(p*.45+uPar*.02+7.3,34.,.92,px)*1.4)*near;
  float s=sr*(1.-t);
  vec3 col;
  if(uDark>.5){
    vec3 base=vec3(.010,.012,.022)+vec3(.016,.02,.036)*(1.-uv.y);
    col=base+vec3(.045,.05,.075)*pool;
    col+=s*(.16+1.9*beam)*vec3(.88,.92,1.);
    col=mix(col,vec3(.035+.965*beam),t);              /* плоский белый текст под лучом */
  }else{
    vec3 base=mix(vec3(.972,.972,.98),vec3(.94,.942,.955),uv.y);
    vec3 dk=vec3(.03,.032,.045)+vec3(.02,.022,.032)*(1.-uv.y);
    vec3 bg=mix(base,dk,max(beam,pool*.3));             /* чёрный луч затемняет фон */
    col=bg+s*1.9*beam*vec3(.88,.92,1.);                /* под лучом звёзды светлые */
    /* вне луча буквы того же цвета, что фон под ними, под лучом — чисто белые */
    col=mix(col,mix(bg+vec3(.012),vec3(1.),smoothstep(0.,.6,beam)),t);
    col-=sr*vec3(.24,.24,.27)*(1.-beam);               /* тёмные звёзды и поверх букв — надпись не читается без фонарика */
  }
  gl_FragColor=vec4(col,1.);}`;

export function mountStage(canvas, { dark = true, reduced = false, area = canvas } = {}) {
  let gl;
  try { gl = canvas.getContext('webgl', { antialias: false, premultipliedAlpha: false, powerPreference: 'high-performance' }); } catch (e) { gl = null; }
  if (!gl) return null;

  /* ---- ресурсы WebGL: создаются при запуске и заново после потери контекста ---- */
  let u = null, texText = null, texBlur = null, lost = false;
  function setup() {
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; } return s; };
    const v = sh(gl.VERTEX_SHADER, VS), f = sh(gl.FRAGMENT_SHADER, FS);
    if (!v || !f) return false;
    const pr = gl.createProgram(); gl.attachShader(pr, v); gl.attachShader(pr, f); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return false;
    gl.useProgram(pr);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = n => gl.getUniformLocation(pr, n);
    u = { res: U('uRes'), light: U('uLight'), par: U('uPar'), time: U('uTime'), dark: U('uDark'), rad: U('uRad'), on: U('uOn') };
    const mkTex = unit => {
      const tx = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tx);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return tx;
    };
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    texText = mkTex(0); texBlur = mkTex(1);
    gl.uniform1i(U('uTex'), 0); gl.uniform1i(U('uBlur'), 1);
    return true;
  }
  if (!setup()) return null;

  const txt = document.createElement('canvas'), blr = document.createElement('canvas');
  let W = 0, H = 0, isDark = dark ? 1 : 0, raf = 0, visible = true, t0 = performance.now(), last = t0;
  /* фонарик: до первого движения света нет (на сенсорных экранах — сразу в центре) */
  const touchOnly = matchMedia('(hover: none)').matches;
  let lx = .5, ly = .58, tx = .5, ty = .58, on = touchOnly ? 1 : 0, onTo = on, rad = .24;

  function drawText() {
    txt.width = blr.width = W; txt.height = blr.height = H;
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
    /* размытая копия надписи — для мягкой тени и густоты звёзд */
    const bx = blr.getContext('2d');
    bx.clearRect(0, 0, W, H);
    bx.filter = `blur(${Math.round(H * .018)}px)`;
    bx.drawImage(txt, 0, 0);
    bx.filter = 'none';
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texText);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, txt);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, texBlur);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, blr);
  }
  function resize(force = false) {
    if (lost) return;
    const r = canvas.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return;
    /* полное разрешение экрана (HD), но не больше ~5 млн пикселей */
    const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(5e6 / Math.max(1, r.width * r.height)));
    const nw = Math.max(2, Math.round(r.width * dpr)), nh = Math.max(2, Math.round(r.height * dpr));
    if (!force && nw === W && nh === H) return;
    W = canvas.width = nw; H = canvas.height = nh;
    rad = r.width / r.height < .85 ? .32 : .24;
    gl.viewport(0, 0, W, H);
    drawText();
    frame();
  }
  function step(now) {
    const dt = Math.min(.05, Math.max(0, now - last) / 1000); last = now;
    const k = reduced ? 1 : 1 - Math.pow(.0005, dt);          // быстро и плавно за курсором, сам не двигается
    lx += (tx - lx) * k; ly += (ty - ly) * k;
    on += (onTo - on) * Math.min(1, dt * 4);
  }
  function frame() {
    if (lost || !u || gl.isContextLost()) return;
    gl.uniform2f(u.res, W, H);
    gl.uniform2f(u.light, lx, ly);
    gl.uniform2f(u.par, lx - .5, ly - .5);
    gl.uniform1f(u.time, reduced ? 3 : (performance.now() - t0) / 1000);
    gl.uniform1f(u.dark, isDark);
    gl.uniform1f(u.rad, rad);
    gl.uniform1f(u.on, on);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function loop(now) { raf = 0; if (!visible || document.hidden || lost) return; step(now); frame(); raf = requestAnimationFrame(loop); }
  const kick = () => { if (!raf && !lost) { last = performance.now(); raf = requestAnimationFrame(loop); } };

  /* курсор или палец над первым экраном — туда светит фонарик; без движения свет стоит на месте */
  const onMove = e => {
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = 1 - (e.clientY - r.top) / r.height;
    if (x < -.05 || x > 1.05 || y < -.05 || y > 1.05) return;
    if (!onTo) { lx = x; ly = y; }                              // первый раз — свет появляется прямо под курсором
    tx = x; ty = y; onTo = 1;
    kick();
    if (reduced) { lx = tx; ly = ty; on = 1; frame(); }
  };
  area.addEventListener('pointermove', onMove, { passive: true });
  area.addEventListener('pointerdown', onMove, { passive: true });

  /* браузер может забрать WebGL у фоновой вкладки — разрешаем восстановление и собираем всё заново */
  const onLost = e => { e.preventDefault(); lost = true; cancelAnimationFrame(raf); raf = 0; };
  const onRestored = () => { lost = false; if (setup()) { resize(true); kick(); } };
  canvas.addEventListener('webglcontextlost', onLost);
  canvas.addEventListener('webglcontextrestored', onRestored);
  /* вернулись на вкладку (или страницу из истории) — перезапустить отрисовку и перерисовать кадр */
  const onBack = () => { if (document.hidden) return; if (!lost && gl.isContextLost()) lost = true; if (!lost) { resize(true); kick(); } };
  document.addEventListener('visibilitychange', onBack);
  addEventListener('pageshow', onBack);
  addEventListener('focus', onBack);

  const ro = new ResizeObserver(() => resize()); ro.observe(canvas);
  const io = new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) kick(); }); io.observe(canvas);
  if (document.fonts) document.fonts.ready.then(() => { if (W && !lost) { drawText(); frame(); } });
  resize(); kick();

  return {
    setScroll() {},
    setDark(d) { isDark = d ? 1 : 0; frame(); kick(); },
    destroy() {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      area.removeEventListener('pointermove', onMove); area.removeEventListener('pointerdown', onMove);
      canvas.removeEventListener('webglcontextlost', onLost); canvas.removeEventListener('webglcontextrestored', onRestored);
      document.removeEventListener('visibilitychange', onBack); removeEventListener('pageshow', onBack); removeEventListener('focus', onBack);
      const lose = gl.getExtension('WEBGL_lose_context'); lose && lose.loseContext();
    },
  };
}
