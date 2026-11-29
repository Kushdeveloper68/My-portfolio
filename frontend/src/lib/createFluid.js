/*
 * createFluid: a real fluid simulation on the GPU (velocity, pressure, vorticity, dye).
 * One shared copy, used by Hero, About, Skills, Services, Projects, Journey and Contact.
 * Ink is dye carried by the flow. Returns null where WebGL2 float targets are missing.
 */
export default function createFluid(){
    const cv = document.createElement('canvas');
    cv.className = 'fluid'; cv.setAttribute('aria-hidden','true');
    const gl = cv.getContext('webgl2', {alpha:true, premultipliedAlpha:true, antialias:false, depth:false, stencil:false});
    if(!gl) return null;
    if(!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'))) return null;

    const VS = `#version 300 es
in vec2 aPosition; out vec2 vUv,vL,vR,vT,vB; uniform vec2 texelSize;
void main(){ vUv=aPosition*.5+.5; vL=vUv-vec2(texelSize.x,0.); vR=vUv+vec2(texelSize.x,0.); vT=vUv+vec2(0.,texelSize.y); vB=vUv-vec2(0.,texelSize.y); gl_Position=vec4(aPosition,0.,1.); }`;
    const HEAD = '#version 300 es\nprecision highp float;\nprecision highp sampler2D;\nin vec2 vUv,vL,vR,vT,vB;\nout vec4 outColor;\n';
    const compile = (type,src)=>{
      const sh = gl.createShader(type); gl.shaderSource(sh,src); gl.compileShader(sh);
      if(!gl.getShaderParameter(sh, gl.COMPILE_STATUS)){ console.warn(gl.getShaderInfoLog(sh)); return null; }
      return sh;
    };
    const vsh = compile(gl.VERTEX_SHADER, VS);
    function program(body){
      const fsh = compile(gl.FRAGMENT_SHADER, HEAD + body);
      if(!vsh || !fsh) return null;
      const p = gl.createProgram();
      gl.attachShader(p,vsh); gl.attachShader(p,fsh); gl.bindAttribLocation(p,0,'aPosition'); gl.linkProgram(p);
      if(!gl.getProgramParameter(p, gl.LINK_STATUS)){ console.warn(gl.getProgramInfoLog(p)); return null; }
      const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for(let i=0;i<n;i++){ const nm = gl.getActiveUniform(p,i).name; u[nm] = gl.getUniformLocation(p,nm); }
      return {p,u};
    }
    const P = {
      splat: program(`uniform sampler2D uTarget; uniform float aspectRatio, radius, maxMode; uniform vec3 color; uniform vec2 point;
        void main(){ vec2 d=vUv-point; d.x*=aspectRatio; vec3 sp=exp(-dot(d,d)/radius)*color; vec3 b=texture(uTarget,vUv).xyz;
          outColor=vec4(maxMode>.5 ? max(b,sp) : b+sp, 1.); }`),
      advect: program(`uniform sampler2D uVelocity,uSource; uniform vec2 texelSize; uniform float dt,dissipation;
        void main(){ vec2 c=vUv-dt*texture(uVelocity,vUv).xy*texelSize; outColor=texture(uSource,c)/(1.+dissipation*dt); }`),
      div: program(`uniform sampler2D uVelocity;
        void main(){ float L=texture(uVelocity,vL).x,R=texture(uVelocity,vR).x,T=texture(uVelocity,vT).y,B=texture(uVelocity,vB).y; vec2 C=texture(uVelocity,vUv).xy;
          if(vL.x<0.)L=-C.x; if(vR.x>1.)R=-C.x; if(vT.y>1.)T=-C.y; if(vB.y<0.)B=-C.y; outColor=vec4(.5*(R-L+T-B),0.,0.,1.); }`),
      curl: program(`uniform sampler2D uVelocity;
        void main(){ float L=texture(uVelocity,vL).y,R=texture(uVelocity,vR).y,T=texture(uVelocity,vT).x,B=texture(uVelocity,vB).x; outColor=vec4(.5*(R-L-T+B),0.,0.,1.); }`),
      vort: program(`uniform sampler2D uVelocity,uCurl; uniform float curl,dt;
        void main(){ float L=texture(uCurl,vL).x,R=texture(uCurl,vR).x,T=texture(uCurl,vT).x,B=texture(uCurl,vB).x,C=texture(uCurl,vUv).x;
          vec2 f=.5*vec2(abs(T)-abs(B),abs(R)-abs(L)); f/=length(f)+.0001; f*=curl*C; f.y*=-1.;
          vec2 v=texture(uVelocity,vUv).xy+f*dt; outColor=vec4(clamp(v,-1000.,1000.),0.,1.); }`),
      press: program(`uniform sampler2D uPressure,uDivergence;
        void main(){ float L=texture(uPressure,vL).x,R=texture(uPressure,vR).x,T=texture(uPressure,vT).x,B=texture(uPressure,vB).x; float d=texture(uDivergence,vUv).x;
          outColor=vec4((L+R+B+T-d)*.25,0.,0.,1.); }`),
      grad: program(`uniform sampler2D uPressure,uVelocity;
        void main(){ float L=texture(uPressure,vL).x,R=texture(uPressure,vR).x,T=texture(uPressure,vT).x,B=texture(uPressure,vB).x;
          vec2 v=texture(uVelocity,vUv).xy-vec2(R-L,T-B); outColor=vec4(v,0.,1.); }`),
      clear: program(`uniform sampler2D uTexture; uniform float value; void main(){ outColor=value*texture(uTexture,vUv); }`),
      pull: program(`uniform sampler2D uVelocity,uDye; uniform vec2 uHead; uniform float aspectRatio,k,dt;
        void main(){ vec2 v=texture(uVelocity,vUv).xy; float d=clamp(texture(uDye,vUv).r,0.,1.);
          vec2 to=uHead-vUv; to.x*=aspectRatio; float dist=length(to); vec2 dir=to/(dist+1e-4); dir.x/=aspectRatio;
          v+=dir*smoothstep(.02,.4,dist)*d*k*dt; outColor=vec4(v,0.,1.); }`),
      soften: program(`uniform sampler2D uTexture; uniform float amount;
        void main(){ vec4 c=texture(uTexture,vUv); vec4 s=(texture(uTexture,vL)+texture(uTexture,vR)+texture(uTexture,vT)+texture(uTexture,vB))*.25; outColor=max(mix(c,s,amount),vec4(0.)); }`),
      erase: program(`uniform sampler2D uTarget; uniform vec2 point; uniform float aspectRatio,radius,strength,cap0,tm,ragged;
        void main(){ vec2 d=vUv-point; d.x*=aspectRatio; float a=atan(d.y,d.x);
          float r=length(d)*(1.+ragged*(.15*sin(a*5.+tm*2.)+.10*sin(a*9.-tm*3.)+.06*sin(a*17.+tm*1.3)));
          float m=exp(-pow(r*r/radius,2.)); float cap=cap0*(1.-strength*m);
          outColor=vec4(min(texture(uTarget,vUv).r,cap),0.,0.,1.); }`),
      cover: program(`uniform sampler2D uTarget; uniform vec2 point; uniform float aspectRatio,radius,strength,cap0,tm,ragged;
        void main(){ vec2 d=vUv-point; d.x*=aspectRatio; float a=atan(d.y,d.x);
          float r=length(d)*(1.+ragged*(.15*sin(a*5.+tm*2.)+.10*sin(a*9.-tm*3.)+.06*sin(a*17.+tm*1.3)));
          float m=exp(-pow(r*r/radius,2.)); float cap=cap0*(1.-strength*m);
          outColor=vec4(max(texture(uTarget,vUv).r,cap),0.,0.,1.); }`),
      radial: program(`uniform sampler2D uVelocity; uniform vec2 point; uniform float aspectRatio,ring,width,strength,tm;
        void main(){ vec2 d=vUv-point; d.x*=aspectRatio; float r=length(d); float a=atan(d.y,d.x);
          vec2 dir=d/(r+1e-4); dir.x/=aspectRatio; float w=exp(-pow((r-ring)/width,2.));
          float n=1.+.4*sin(a*5.+tm*2.)+.25*sin(a*11.-tm*3.);
          outColor=vec4(texture(uVelocity,vUv).xy+dir*w*strength*n,0.,1.); }`),
      inject: program(`uniform sampler2D uTarget,uMask; uniform float prog,rate,dt; uniform vec2 uGrid;
        float hs(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
        void main(){ float d=texture(uTarget,vUv).r; float m=smoothstep(.35,.65,texture(uMask,vUv).a);
          float gate=step(hs(floor(vUv*uGrid)),prog); outColor=vec4(min(1.7,d+m*gate*rate*dt),0.,0.,1.); }`),
      show: program(`uniform sampler2D uTexture; uniform float thin;
        void main(){ float d=texture(uTexture,vUv).r; float a=smoothstep(.46,.5,d);
          float k=thin>.5 ? smoothstep(.5,1.3,d) : 1.; vec3 col=mix(vec3(.34),vec3(.043),k); outColor=vec4(col*a,a); }`)
    };
    for(const k in P) if(!P[k]) return null;

    const quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,-1,1,1,1,1,-1]), gl.STATIC_DRAW);
    const idx = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idx);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0,1,2,0,2,3]), gl.STATIC_DRAW);
    gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0); gl.enableVertexAttribArray(0);

    const owned = [];   /* every texture/framebuffer this simulation made, so a rebuild can free the old ones */
    const fbo = (w,h)=>{
      const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,null);
      const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      owned.push({tex, f});
      return {tex, f, w, h, tx:1/w, ty:1/h, ok: gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE,
        at(i){ gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex); return i; }};
    };
    const dbl = (w,h)=>{ let a = fbo(w,h), b = fbo(w,h); return {get read(){return a;}, get write(){return b;}, swap(){ const t = a; a = b; b = t; }, w, h, tx:1/w, ty:1/h, ok:a.ok && b.ok}; };
    const res = r=>{ const asp = Math.max(innerWidth/innerHeight, innerHeight/innerWidth); const lo = Math.round(r), hi = Math.round(r * asp); return innerWidth > innerHeight ? {w:hi,h:lo} : {w:lo,h:hi}; };

    const params = {curl:2, velDiss:3.5, soft:.18, pull:240, dissLive:1, dissRest:1.9, force:2200, velR:1.4, headR:1.45};
    let vel, dye, divg, curlT, pres, W = 1, H = 1, q = 1;
    let lost = false;
    cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; });
    function build(){
      owned.forEach((o) => { gl.deleteTexture(o.tex); gl.deleteFramebuffer(o.f); }); owned.length = 0;   /* without this every resize leaked ~12 MB of GPU memory until the tab crashed */
      W = innerWidth; H = innerHeight;
      cv.width = Math.max(2, Math.round(W * .75)); cv.height = Math.max(2, Math.round(H * .75));
      const s = res(128 * q), d = res(512 * q);
      vel = dbl(s.w,s.h); dye = dbl(d.w,d.h); divg = fbo(s.w,s.h); curlT = fbo(s.w,s.h); pres = dbl(s.w,s.h);
      return vel.ok && dye.ok && divg.ok && curlT.ok && pres.ok;
    }
    if(!build()) return null;

    const use = pr=> gl.useProgram(pr.p);
    function blit(t){
      if(t){ gl.viewport(0,0,t.w,t.h); gl.bindFramebuffer(gl.FRAMEBUFFER, t.f); }
      else { gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
      gl.drawElements(gl.TRIANGLES,6,gl.UNSIGNED_SHORT,0);
    }
    function splat(x,y,fx,fy,amt,rDye,rVel){
      const a = W / H, u = P.splat.u;
      use(P.splat);
      gl.uniform1i(u.uTarget, vel.read.at(0)); gl.uniform1f(u.aspectRatio, a); gl.uniform2f(u.point, x, y);
      gl.uniform3f(u.color, fx, fy, 0); gl.uniform1f(u.radius, rVel); gl.uniform1f(u.maxMode, 0);
      blit(vel.write); vel.swap();
      gl.uniform1i(u.uTarget, dye.read.at(0)); gl.uniform3f(u.color, amt, 0, 0); gl.uniform1f(u.radius, rDye); gl.uniform1f(u.maxMode, 1);
      blit(dye.write); dye.swap();
    }
    function step(dt, o){
      gl.disable(gl.BLEND);
      let pr = P.curl; use(pr);
      gl.uniform2f(pr.u.texelSize, vel.tx, vel.ty); gl.uniform1i(pr.u.uVelocity, vel.read.at(0)); blit(curlT);
      pr = P.vort; use(pr);
      gl.uniform2f(pr.u.texelSize, vel.tx, vel.ty); gl.uniform1i(pr.u.uVelocity, vel.read.at(0)); gl.uniform1i(pr.u.uCurl, curlT.at(1));
      gl.uniform1f(pr.u.curl, params.curl); gl.uniform1f(pr.u.dt, dt); blit(vel.write); vel.swap();
      pr = P.div; use(pr);
      gl.uniform2f(pr.u.texelSize, vel.tx, vel.ty); gl.uniform1i(pr.u.uVelocity, vel.read.at(0)); blit(divg);
      pr = P.clear; use(pr);
      gl.uniform1i(pr.u.uTexture, pres.read.at(0)); gl.uniform1f(pr.u.value, .8); blit(pres.write); pres.swap();
      pr = P.press; use(pr);
      gl.uniform2f(pr.u.texelSize, vel.tx, vel.ty); gl.uniform1i(pr.u.uDivergence, divg.at(0));
      for(let i=0;i<20;i++){ gl.uniform1i(pr.u.uPressure, pres.read.at(1)); blit(pres.write); pres.swap(); }
      pr = P.grad; use(pr);
      gl.uniform2f(pr.u.texelSize, vel.tx, vel.ty); gl.uniform1i(pr.u.uPressure, pres.read.at(0)); gl.uniform1i(pr.u.uVelocity, vel.read.at(1));
      blit(vel.write); vel.swap();
      if(o.active){                                   /* the spring: dye is pulled back toward the head */
        pr = P.pull; use(pr);
        gl.uniform1i(pr.u.uVelocity, vel.read.at(0)); gl.uniform1i(pr.u.uDye, dye.read.at(1));
        gl.uniform2f(pr.u.uHead, o.head[0], o.head[1]); gl.uniform1f(pr.u.aspectRatio, W / H);
        gl.uniform1f(pr.u.k, params.pull); gl.uniform1f(pr.u.dt, dt); blit(vel.write); vel.swap();
      }
      pr = P.advect; use(pr);
      gl.uniform2f(pr.u.texelSize, vel.tx, vel.ty);
      gl.uniform1i(pr.u.uVelocity, vel.read.at(0)); gl.uniform1i(pr.u.uSource, vel.read.at(0));
      gl.uniform1f(pr.u.dt, dt); gl.uniform1f(pr.u.dissipation, params.velDiss); blit(vel.write); vel.swap();
      gl.uniform1i(pr.u.uVelocity, vel.read.at(0)); gl.uniform1i(pr.u.uSource, dye.read.at(1));
      gl.uniform1f(pr.u.dissipation, o.hold ? 0 : (o.resting ? params.dissRest : params.dissLive)); blit(dye.write); dye.swap();
      pr = P.soften; use(pr);                         /* a little diffusion: surface tension, so shapes merge smoothly */
      gl.uniform2f(pr.u.texelSize, dye.tx, dye.ty); gl.uniform1i(pr.u.uTexture, dye.read.at(0)); gl.uniform1f(pr.u.amount, params.soft);
      blit(dye.write); dye.swap();
    }
    function render(thin){
      const pr = P.show; use(pr);
      gl.uniform2f(pr.u.texelSize, dye.tx, dye.ty); gl.uniform1i(pr.u.uTexture, dye.read.at(0));
      gl.uniform1f(pr.u.thin, thin ? 1 : 0);
      blit(null);
    }
    const fill = v=> splat(.5, .5, 0, 0, v, 500, 1);                       /* the whole screen is one black sheet */
    function erase(x,y,rad,strength,tm,ragged){                              /* cap the dye: thins the sheet, then tears it */
      const pr = P.erase; use(pr);
      gl.uniform1i(pr.u.uTarget, dye.read.at(0)); gl.uniform1f(pr.u.aspectRatio, W / H); gl.uniform2f(pr.u.point, x, y);
      gl.uniform1f(pr.u.radius, rad); gl.uniform1f(pr.u.strength, strength); gl.uniform1f(pr.u.cap0, 1.7);
      gl.uniform1f(pr.u.tm, tm || 0); gl.uniform1f(pr.u.ragged, ragged || 0);
      blit(dye.write); dye.swap();
    }
    function cover(x,y,rad,strength,tm,ragged){                              /* the tear played backwards: black everywhere except the closing hole */
      const pr = P.cover; use(pr);
      gl.uniform1i(pr.u.uTarget, dye.read.at(0)); gl.uniform1f(pr.u.aspectRatio, W / H); gl.uniform2f(pr.u.point, x, y);
      gl.uniform1f(pr.u.radius, rad); gl.uniform1f(pr.u.strength, strength); gl.uniform1f(pr.u.cap0, 1.7);
      gl.uniform1f(pr.u.tm, tm || 0); gl.uniform1f(pr.u.ragged, ragged || 0);
      blit(dye.write); dye.swap();
    }
    function radial(x,y,ring,width,strength,tm){                             /* an outward push on the rim of the hole */
      const pr = P.radial; use(pr);
      gl.uniform1i(pr.u.uVelocity, vel.read.at(0)); gl.uniform1f(pr.u.aspectRatio, W / H); gl.uniform2f(pr.u.point, x, y);
      gl.uniform1f(pr.u.ring, ring); gl.uniform1f(pr.u.width, width); gl.uniform1f(pr.u.strength, strength); gl.uniform1f(pr.u.tm, tm || 0);
      blit(vel.write); vel.swap();
    }
    const maskTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, maskTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    function setMask(c){ gl.bindTexture(gl.TEXTURE_2D, maskTex); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); }
    function inject(prog, rate, dt){                                         /* pour ink wherever the heading's mask is, as scattered specks first */
      const pr = P.inject; use(pr);
      gl.uniform1i(pr.u.uTarget, dye.read.at(0)); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, maskTex); gl.uniform1i(pr.u.uMask, 1);
      gl.uniform1f(pr.u.prog, prog); gl.uniform1f(pr.u.rate, rate); gl.uniform1f(pr.u.dt, dt); gl.uniform2f(pr.u.uGrid, W/9, H/9);
      blit(dye.write); dye.swap();
    }
    return {canvas:cv, inject, setMask, splat, step, render, params,
      /* a phone's address bar growing/shrinking fires resize constantly: only rebuild on a real size change */
      resize(){ if(Math.abs(innerWidth - W) < 2 && Math.abs(innerHeight - H) < H*.22) return; build(); },
      get lost(){ return lost || gl.isContextLost(); }, fill, erase, cover, radial, degrade(){ q = .62; build(); },
      /* free the GPU context when a section leaves the screen (browsers allow only ~16 live contexts per page) */
      dispose(){ cv.remove(); const lose = gl.getExtension('WEBGL_lose_context'); if(lose) lose.loseContext(); }};

  }
