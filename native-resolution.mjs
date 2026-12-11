// Applied to the verified ThreeUI document at build time. Leave the vendor file intact.
export function nativeResolution(html) {
  function edit(from, to) {
    if (!html.includes(from)) throw new Error('ThreeUI source changed near ' + from.slice(0, 64))
    html = html.replace(from, () => to)
  }
  function section(start, end, replacement) {
    const first = html.indexOf(start)
    const last = html.indexOf(end, first + 1)
    if (first < 0 || last < 0) throw new Error('Missing renderer section ' + start)
    edit(html.slice(first, last), replacement)
  }

  // Touch input still controls hover behavior. It no longer lowers render quality.
  section('const HI = qs(', 'function initGL()', `
const LOW = false;
const WANT_POST = true;
const WANT_SHADOW = true;
const displayRatio = () => window.devicePixelRatio || 1;
let samples = 0;

// Three r149 uses RGBA16F with a DEPTH_COMPONENT16 renderbuffer here.
// Multisampling must be supported for both attachments at the same count.
function sceneSamples() {
  const gl = renderer.getContext();
  if (!renderer.capabilities.isWebGL2) return 0;
  const supported = format => Array.from(
    gl.getInternalformatParameter(gl.RENDERBUFFER, format, gl.SAMPLES) || []
  );
  const depth = supported(gl.DEPTH_COMPONENT16);
  return Math.max(0, ...supported(gl.RGBA16F).filter(n => depth.includes(n)));
}

`)
  edit('renderer.setPixelRatio(Math.min(devicePixelRatio || 1, DPR_CAP));',
       'renderer.setPixelRatio(displayRatio());\n  samples = sceneSamples();')
  // A window can move to a denser monitor without a CSS resize or a
  // resolution media-query event in the child frame. Check before drawing.
  edit('renderer.setPixelRatio(Math.min(devicePixelRatio || 1, DPR_CAP) * PERF.scale);',
       `if (renderer.getPixelRatio() !== displayRatio()) {
    renderer.setPixelRatio(displayRatio());
    window.dispatchEvent(new Event('portfolio-density'));
  }`)
  edit('function frame(now) {\n  if (!running) return;',
       'function frame(now) {\n  if (!running) return;\n  if (renderer.getPixelRatio() !== displayRatio()) resize();')
  section('  if (!PERF.locked', '  RIG.prog = progressFor(scrollY);', '')
  section('  /* multisampling is the first', '  CARDS.forEach(C =>', '')
  edit('samples: LOW ? 0 : 2', 'samples: samples')
  edit('t.anisotropy = Math.min(o.aniso || 8, maxAniso);', 't.anisotropy = Math.max(1, maxAniso);')
  edit('const S = LOW ? 1024 : 2048;', 'const S = Math.min(4096, renderer.capabilities.maxTextureSize);')
  // Draw glyphs at higher source resolution without changing the mesh or spacing.
  edit("const c = cvs(cw, chh), x = c.getContext('2d');\n    x.font", `const scale = Math.min(4, Math.floor(renderer.capabilities.maxTextureSize / Math.max(cw, chh)));
    const c = cvs(cw * scale, chh * scale), x = c.getContext('2d');
    x.scale(scale, scale);
    x.font`)

  // Live views and fabric surfaces must match the primary canvas on every display.
  edit('const pr = Math.min(renderer.getPixelRatio(), 2);', 'const pr = renderer.getPixelRatio();')
  edit('const dpr = Math.min(devicePixelRatio || 1, 2);', 'const dpr = displayRatio();')
  edit('      const dpr = Math.min(devicePixelRatio || 1, 2);\n', '')
  edit('const w = Math.round(fr.clientWidth * dpr)', 'const dpr = displayRatio();\n        const w = Math.round(fr.clientWidth * dpr)')
  edit('ro.observe(output);', "ro.observe(output);\n  addEventListener('portfolio-density', () => { syncSize(); upload(); start(); });")
  edit('if (C.dirty || Math.abs(u.push - u.want) > .002 || (FRAME + i * 7) % 24 === 0) {', '{')
  section('/* Each viewport keeps its own buffer', '/* The blit lands', '')
  edit('let FRAME = 0;\nfunction render() {\n  FRAME++;', 'function render() {')
  edit('    const u = C.cam.userData;\n    {\n      aimCard', '    {\n      aimCard')
  edit('  C.dirty = true;\n', '')
  edit('      C.dirty = false;\n', '')
  edit('  CARDS.forEach(C => { C.dirty = true; });\n','')
  edit('type: THREE.HalfFloatType, depthBuffer: true, stencilBuffer: false',
       'type: THREE.HalfFloatType, depthBuffer: true, stencilBuffer: false, samples: samples')
  if (/DPR_CAP|PERF\.|Math\.min\(devicePixelRatio|Math\.min\(renderer.getPixelRatio/.test(html)) {
    throw new Error('A density cap or adaptive scene scaler is still present')
  }
  return html
}
