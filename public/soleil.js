// L'étoile : elle grossit à mesure que le temps passe. Un shader léger, avec un dégradé de secours.
const FRAG = `precision mediump float; uniform vec2 r; uniform float t, p;
float h(vec2 q){ return fract(sin(dot(q, vec2(127.1,311.7)))*43758.5453); }
float b(vec2 q){ vec2 i=floor(q), f=fract(q); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float n(vec2 q){ float s=0., a=.5; for(int i=0;i<4;i++){ s+=a*b(q); q=q*2.03+7.1; a*=.5; } return s; }
void main(){ vec2 u=(gl_FragCoord.xy-.5*r)/r.y; float R=mix(.34,1.5,p*p*.75+p*.25); vec2 c=vec2(r.x/r.y*.5+mix(.02,.62,p), mix(-.30,-.12,p));
 vec2 d=u-c; float l=length(d), a=atan(d.y,d.x); vec3 k=vec3(.075,.035,.095)+vec3(.05,.01,.05)*n(u*2.);
 float e=h(floor(gl_FragCoord.xy/2.)); if(e>.9985) k+=vec3(.7)*(e-.9985)/.0015*step(R*1.05,l);
 float co=n(vec2(a*5., l*3.-t*.12)); float g=max(0.,1.-(l-R)/(.55+.3*p)); k+=vec3(1.,.36,.10)*pow(g,3.2)*(.45+.65*co);
 if(l<R){ float m=sqrt(1.-l*l/(R*R)); vec2 q=d/(R*(.45+.55*m)); float z=n(q*5.+vec2(t*.03,-t*.02)+n(q*9.-t*.04)); vec3 s=mix(vec3(.80,.17,.05),vec3(1.,.66,.20),z*1.25); s=mix(s,vec3(1.,.86,.50),pow(m,2.5)*.45*z*1.6); s*=.55+.5*m; k=mix(k,s,smoothstep(0.,.02,(R-l)/R)); }
 gl_FragColor=vec4(k,1.); }`;
export function creerSoleil(cv) {
  let p = 0, but = 0; const gl = cv.getContext('webgl', { antialias: false });
  const secours = () => { cv.style.background = `radial-gradient(circle at ${100 + 10 * p}% 75%, #ffb43c 0, #c9330d ${20 + 60 * p}%, #4a1420 ${32 + 70 * p}%, #1c0f22 ${60 + 70 * p}%)`; };
  if (!gl) { secours(); return v => { p = v; secours(); }; }
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a; void main(){ gl_Position=vec4(a,0.,1.); }')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
  const U = k => gl.getUniformLocation(pr, k), ur = U('r'), ut = U('t'), up = U('p'), calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let ech = .6, avant = 0, lents = 0;
  const image = t => { requestAnimationFrame(image); const dt = t - avant; if (dt < 45) return; avant = t; if (dt > 120 && dt < 1000 && ++lents > 12 && ech > .2) { ech *= .7; lents = 0; }
    const w = Math.round(innerWidth * ech), H = Math.round(innerHeight * ech); if (cv.width !== w || cv.height !== H) { cv.width = w; cv.height = H; gl.viewport(0, 0, w, H); }
    p += (but - p) * .03; gl.uniform2f(ur, w, H); gl.uniform1f(ut, calme ? 0 : t / 1000 % 3600); gl.uniform1f(up, p); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  requestAnimationFrame(image); return v => { if (!avant || Math.abs(v - but) > .3) p = v; but = v; };
}
