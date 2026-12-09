import{a as Ie}from"../chunks/chunk-LFIZQRGP.js";import{c as ne,i as q,k as dt}from"../chunks/chunk-UWQYACJN.js";q();q();var k=ne(dt(),1);var ie=ne(Ie(),1),F=24,ht=8,X=3,pt=1.8,$=["top","middle","bottom"],gt={top:{x:10,y:.5,rotate:-.4},middle:{x:5,y:0,rotate:.2},bottom:{x:2,y:-.7,rotate:-1}},vt={top:{offset:1,step:.2,light:.2,flip:1,depth:1,drift:.6},middle:{offset:2,step:.15,light:1,flip:0,depth:0,drift:1},bottom:{offset:1.5,step:.2,light:.32,flip:0,depth:.6,drift:1.4}},xt=`#version 300 es
in vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`,wt=`#version 300 es
precision highp float;
precision highp int;
uniform vec2 uResolution;
uniform float uRatio;
uniform vec4 uWave[3];
uniform vec4 uShape[3];
uniform vec4 uParallax[3];
uniform int uCount[3];
uniform vec4 uLine[${F*3}];
uniform vec3 uLineColor[${F*3}];
uniform vec2 uMouseWarp[3];
uniform float uHaloReach;
uniform float uWidth;
uniform float uGlow;
uniform float uBrightness;
uniform float uFocus;
uniform float uEdgeFade;
uniform vec4 uMouse;
uniform float uBendRadius;
uniform float uBendStrength;
uniform vec4 uClicks[${X}];
uniform float uLight;
uniform float uOpaque;
uniform vec3 uBackground;
uniform float uOpacity;
uniform float uStyle;
uniform float uSpacing;
out vec4 outColor;

vec3 toSrgb(vec3 c) {
  return pow(max(c, 0.0), vec3(1.0 / 2.2));
}

vec3 inkOf(vec3 color) {
  float luma = dot(color, vec3(0.2126, 0.7152, 0.0722));
  return color * min(1.0, 0.16 / max(luma, 0.001));
}

vec2 warp(vec2 p, float rotate, float flip) {
  float angle = rotate * log(length(p) + 1.0);
  vec2 r = p * mat2(cos(angle), sin(angle), -sin(angle), cos(angle));
  if (flip > 0.5) r.x = -r.x;
  return r;
}

void main() {
  vec2 screen = (2.0 * gl_FragCoord.xy - uResolution) / uResolution.y;
  screen.y = -screen.y;
  for (int k = 0; k < ${X}; k++) {
    vec4 click = uClicks[k];
    if (click.w == 0.0) continue;
    float age = click.z;
    float turn = 1.9 * smoothstep(0.0, 0.23, age) * exp(-max(age - 0.23, 0.0) * 1.1) * click.w;
    float spread = 0.3 * (1.0 + age * 0.55);
    vec2 offset = screen - click.xy;
    float angle = turn * exp(-dot(offset, offset) / (spread * spread));
    screen = click.xy + mat2(cos(angle), sin(angle), -sin(angle), cos(angle)) * offset;
  }
  vec3 light = vec3(0.0);
  vec3 bloom = vec3(0.0);
  vec3 inkColor = vec3(0.0);
  float inkAlpha = 0.0;
  float aa = 0.75 * uRatio;
  float invSigma = 1.0 / max(uBendRadius * uBendRadius, 1e-4);
  float tight = 1.0 / (2.6 * uRatio);
  float wide = 1.0 / (11.0 * uRatio);

  for (int w = 0; w < 3; w++) {
    int count = uCount[w];
    if (count <= 0) continue;
    vec4 wave = uWave[w];
    vec4 shape = uShape[w];
    vec2 r = warp(screen + uParallax[w].xy, wave.z, shape.w);
    vec2 rm = uMouseWarp[w];
    float blur = uFocus * uParallax[w].z;
    float width = uWidth * (1.0 + blur * 2.5);
    float soft = aa * (1.0 + blur * 7.0);
    float energy = (uWidth + aa) / (width + soft) * shape.z;
    float cut = uHaloReach + width * 2.0 + soft;
    float sx = sin(r.x);
    float cx = cos(r.x);
    float along = r.x - rm.x;
    float pull = uMouse.z * exp(-along * along * invSigma);
    float level = r.y + wave.y;
    int first = w * ${F};

    for (int i = 0; i < ${F}; i++) {
      if (i >= count) break;
      vec4 line = uLine[first + i];
      float y = (sx * line.x + cx * line.y) * line.z;
      float near = 0.0;
      if (pull > 0.002) {
        float across = (y - wave.y) - rm.y;
        near = exp(-across * across * invSigma) * pull;
        float push = uBendStrength * near;
        y += across * (uBendStrength < 0.0 ? min(-push, 2.5) : -min(push, 0.9));
      }
      float m = level - y;
      float slope = length(vec2(dFdx(m), dFdy(m)));
      float d = abs(m) / max(slope, 1e-5);
      if (d < cut) {
        float gap = d;
        float size = width;
        if (uStyle > 0.5) {
          float period = uSpacing / (uResolution.y * 0.5);
          float cell = (fract((r.x + line.w) / period + float(i) * 0.37) - 0.5) * uSpacing;
          float span = uStyle > 1.5 ? max(uSpacing * 0.32 - width, 0.0) : 0.0;
          gap = length(vec2(max(abs(cell) - span, 0.0), d));
          size = uStyle > 1.5 ? width : width * 1.6;
        }
        float core = smoothstep(size + soft, size - soft, gap);
        float fall = 1.0 - d / cut;
        float halo = (exp(-gap * tight) * 0.3 + exp(-d * wide) * 0.02 * fall * fall) * uGlow;
        vec3 color = uLineColor[first + i];
        float lift = 1.0 + near * 0.8;
        light += color * core * energy * lift;
        bloom += color * halo * shape.z * lift;
        float a = clamp(clamp(core * energy * 1.15 + halo * shape.z * 0.12, 0.0, 1.0) * lift, 0.0, 1.0);
        inkColor = inkOf(color) * a + inkColor * (1.0 - a);
        inkAlpha = a + inkAlpha * (1.0 - a);
      }
    }
  }

  float edge = 1.0;
  if (uEdgeFade > 0.0) {
    float u = gl_FragCoord.x / uResolution.x;
    float fade = uEdgeFade * 0.45;
    float left = smoothstep(0.0, fade, u);
    float right = smoothstep(0.0, fade, 1.0 - u);
    edge = left * left * (3.0 - 2.0 * left) * right * right * (3.0 - 2.0 * right);
  }

  if (uLight > 0.5) {
    float alpha = inkAlpha * edge * uOpacity;
    vec3 ink = toSrgb(inkColor / max(inkAlpha, 1e-4));
    if (uOpaque > 0.5) {
      outColor = vec4(mix(uBackground, ink, alpha), 1.0);
    } else {
      outColor = vec4(ink * alpha, alpha);
    }
    return;
  }

  vec3 capped = 0.28 * (1.0 - exp(-bloom / 0.28));
  vec3 glow = toSrgb(1.0 - exp(-(light + capped) * uBrightness * 1.2)) * edge * uOpacity;
  if (uOpaque > 0.5) {
    outColor = vec4(uBackground + glow * (1.0 - uBackground), 1.0);
  } else {
    outColor = vec4(glow, max(glow.r, max(glow.g, glow.b)));
  }
}`,O=(n,i,s)=>Math.min(s,Math.max(i,n)),yt=(n,i,s,l)=>{let x=s*Math.log(Math.hypot(n,i)+1),S=Math.cos(x),z=Math.sin(x),V=n*S+i*z;return[l>.5?-V:V,i*S-n*z]},ze=(n,i,s)=>{let l=n.createShader(i);return l?(n.shaderSource(l,s),n.compileShader(l),l):null},At=n=>{let i=ze(n,n.VERTEX_SHADER,xt),s=ze(n,n.FRAGMENT_SHADER,wt),l=n.createProgram();return!i||!s||!l?null:(n.attachShader(l,i),n.attachShader(l,s),n.bindAttribLocation(l,0,"aPosition"),n.linkProgram(l),n.deleteShader(i),n.deleteShader(s),l)},Ve=(n,i)=>{if(!n.getProgramParameter(i,n.LINK_STATUS))return n.deleteProgram(i),null;let s={},l=n.getProgramParameter(i,n.ACTIVE_UNIFORMS);for(let x=0;x<l;x++){let S=n.getActiveUniform(i,x);S&&(s[S.name.replace("[0]","")]=n.getUniformLocation(i,S.name))}return{program:i,uniforms:s}},He=(n,i,s)=>{if(i&&n.getProgramParameter(s,i.COMPLETION_STATUS_KHR)===!1){requestAnimationFrame(()=>He(n,i,s));return}n.deleteProgram(s)},Ne=(n,i,s,l)=>{if(typeof n=="number")return n;if(!Array.isArray(n)||n.length===0)return l;let x=i.indexOf(s);return n[x]??n[n.length-1]??l},St=({linesGradient:n=["#e945f5","#ffffff"],enabledWaves:i=["top","middle","bottom"],lineCount:s=10,lineDistance:l=6,topWavePosition:x,middleWavePosition:S,bottomWavePosition:z,animationSpeed:V=1,amplitude:Ue=1,lineWidth:qe=1,lineStyle:ae="solid",glow:$e=1,brightness:Xe=1,depthOfField:Ge=.5,edgeFade:Ke=0,interactive:Ye=!0,bendRadius:Je=5,bendStrength:Qe=-.5,mouseDamping:Ze=.05,parallax:je=!0,parallaxStrength:et=.2,clickSwirl:tt=!0,intro:ot=!0,mixBlendMode:nt="screen",backgroundColor:re,lightMode:se=!1,opacity:it=1,dpr:at,className:le="",style:rt,...st})=>{let ce=(0,k.useRef)(null),fe=(0,k.useRef)(null),G=(0,k.useRef)(null),K=Array.isArray(i)?i.filter(m=>$.includes(m)):$,ue={stops:Array.isArray(n)&&n.length?n.slice(0,ht):["#ffffff"],waves:$.map(m=>{let h=K.includes(m),e={...gt[m],...m==="top"?x:m==="middle"?S:z};return{count:h?O(Math.round(Ne(s,K,m,10)),0,F):0,distance:Ne(l,K,m,6)*.01,position:e}}),animationSpeed:Math.max(0,V),amplitude:Math.max(0,Ue),lineWidth:Math.max(.1,qe),style:ae==="dashed"?2:ae==="dotted"?1:0,glow:Math.max(0,$e),brightness:Math.max(0,Xe),depthOfField:O(Ge,0,1),edgeFade:O(Ke,0,1),interactive:Ye,bendRadius:Math.max(.1,Je),bendStrength:Qe,mouseDamping:O(Ze,0,1),parallax:je,parallaxStrength:Math.max(0,et),clickSwirl:tt,intro:ot,backgroundColor:re,lightMode:se,opacity:O(it,0,1),dpr:at},M=(0,k.useRef)(ue);return M.current=ue,(0,k.useEffect)(()=>{let m=ce.current,h=fe.current,e=h?.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1});if(!m||!h||!e)return;let W=e.getExtension("KHR_parallel_shader_compile"),w=At(e),y=w&&!W?Ve(e,w):null;if(!w||!W&&!y)return;y&&(w=null);let de=e.createBuffer(),Y=e.createVertexArray();e.bindVertexArray(Y),e.bindBuffer(e.ARRAY_BUFFER,de),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0);let R,J=new Map,me=(o,t)=>{if(!o)return t;let a=String(o);if(J.has(a))return J.get(a);let f=t,u=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(a);if(u){let d=u[1].length===3?u[1].replace(/./g,E=>E+E):u[1],p=parseInt(d,16);f=[(p>>16)/255,(p>>8&255)/255,(p&255)/255]}else if(R===void 0&&(R=document.createElement("canvas").getContext("2d",{willReadFrequently:!0})),R){R.clearRect(0,0,1,1),R.fillStyle="#000000",R.fillStyle=a,R.fillRect(0,0,1,1);let[d,p,E]=R.getImageData(0,0,1,1).data;f=[d/255,p/255,E/255]}return J.set(a,f),f},_=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches??!1,r={x:0,y:0,nx:0,ny:0,vx:0,inside:!1},c={x:0,y:0,influence:0,px:0,py:0},b=[],he=new Float32Array(12),pe=new Float32Array(12),ge=new Float32Array(12),ve=new Int32Array(3),xe=new Float32Array(F*3*4),we=new Float32Array(F*3*3),ye=new Float32Array(6),Q=new Float32Array(X*4),Z=0,L=M.current.intro&&!_?0:1,C=0,I=0,N=!0,j=()=>{if(!y)return;let o=y.uniforms,t=M.current,a=h.width,f=h.height,u=L*L*(3-2*L),d=a/Math.max(1,m.clientWidth),p=t.stops.map(g=>me(g,[1,1,1]).map(v=>Math.pow(v,2.2))),E=(2*c.x-a)/f,P=-(2*c.y-f)/f;t.waves.forEach((g,v)=>{let A=vt[$[v]],{x:Le,y:lt,rotate:Ce}=g.position,Pe=c.px*A.drift,Oe=-c.py*A.drift;he.set([Le,lt,Ce,0],v*4),pe.set([A.offset,A.step,A.light,A.flip],v*4),ge.set([Pe,Oe,A.depth,0],v*4),ye.set(yt(E+Pe,P+Oe,Ce,A.flip),v*2),ve[v]=g.count;for(let T=0;T<g.count;T++){let _e=A.offset+A.step*T,Be=g.distance*T+Le,Te=Be+_e+Z*.1,ct=Math.sin(_e+Z*.2)*.3*t.amplitude*u,De=v*F+T;xe.set([Math.cos(Te),Math.sin(Te),ct,Be],De*4);let We=(g.count>1?T/(g.count-1):0)*Math.max(p.length-1,0),U=Math.min(Math.floor(We),Math.max(p.length-2,0)),ft=Math.min(U+1,p.length-1),oe=O(We-U,0,1),ut=oe*oe*(3-2*oe);for(let D=0;D<3;D++)we[De*3+D]=p[U][D]+(p[ft][D]-p[U][D])*ut}}),Q.fill(0),b.forEach((g,v)=>Q.set([g.x,g.y,g.age,g.spin],v*4)),e.viewport(0,0,a,f),e.useProgram(y.program),e.bindVertexArray(Y),e.uniform2f(o.uResolution,a,f),e.uniform1f(o.uRatio,d),e.uniform4fv(o.uWave,he),e.uniform4fv(o.uShape,pe),e.uniform4fv(o.uParallax,ge),e.uniform1iv(o.uCount,ve),e.uniform4fv(o.uLine,xe),e.uniform3fv(o.uLineColor,we),e.uniform2fv(o.uMouseWarp,ye),e.uniform1f(o.uHaloReach,11*d*Math.log(160*t.glow+1)),e.uniform1f(o.uWidth,t.lineWidth*.5*d),e.uniform1f(o.uGlow,t.glow),e.uniform1f(o.uBrightness,t.brightness*u),e.uniform1f(o.uFocus,t.depthOfField),e.uniform1f(o.uEdgeFade,t.edgeFade),e.uniform4f(o.uMouse,c.x,c.y,c.influence,0),e.uniform1f(o.uBendRadius,t.bendRadius*.09),e.uniform1f(o.uBendStrength,t.bendStrength*2.5),e.uniform4fv(o.uClicks,Q),e.uniform1f(o.uLight,t.lightMode?1:0),e.uniform1f(o.uOpaque,t.backgroundColor?1:0),e.uniform3fv(o.uBackground,me(t.backgroundColor,t.lightMode?[1,1,1]:[0,0,0])),e.uniform1f(o.uOpacity,t.opacity*u),e.uniform1f(o.uStyle,t.style),e.uniform1f(o.uSpacing,(t.style===2?22:9)*d),e.drawArrays(e.TRIANGLES,0,3)},ee=o=>{if(C=0,!N||document.hidden)return;if(!y){if(!w||!W)return;if(!e.getProgramParameter(w,W.COMPLETION_STATUS_KHR)){C=requestAnimationFrame(ee);return}if(y=Ve(e,w),w=null,!y)return}let t=M.current,a=I?O((o-I)/1e3,5e-4,.05):1/60;I=o;let f=_?0:1;Z+=a*t.animationSpeed*f,t.intro&&!_&&L<1?L=Math.min(1,L+a/pt):(!t.intro||_)&&(L=1);let u=1-Math.pow(1-t.mouseDamping,a*60),d=t.interactive&&r.inside&&!_;d&&(c.x+=(r.x-c.x)*u,c.y+=(r.y-c.y)*u),c.influence+=((d?1:0)-c.influence)*u;let p=t.parallax&&d?r.nx*t.parallaxStrength:0,E=t.parallax&&d?r.ny*t.parallaxStrength:0;c.px+=(p-c.px)*u,c.py+=(E-c.py)*u;for(let P=b.length-1;P>=0;P--)b[P].age+=a,b[P].age>4&&b.splice(P,1);j(),C=requestAnimationFrame(ee)},B=()=>{!C&&N&&!document.hidden&&(C=requestAnimationFrame(ee))},te=()=>{let o=M.current,t=Math.max(1,m.clientWidth),a=Math.max(1,m.clientHeight),f=Math.min(o.dpr||window.devicePixelRatio||1,2);h.width=Math.max(1,Math.round(t*f)),h.height=Math.max(1,Math.round(a*f)),j(),B()},Ae=o=>{let t=m.getBoundingClientRect(),a=o.clientX-t.left,f=o.clientY-t.top,u=h.width/Math.max(1,t.width);r.inside=a>=0&&f>=0&&a<=t.width&&f<=t.height;let d=a*u;Math.abs(d-r.x)>.5&&(r.vx=d-r.x),r.x=d,r.y=(t.height-f)*u,r.nx=a/Math.max(1,t.width)-.5,r.ny=.5-f/Math.max(1,t.height)},Se=o=>{let t=r.inside;Ae(o),r.inside&&!t&&c.influence<.05&&(c.x=r.x,c.y=r.y),B()},Me=o=>{if(Ae(o),!r.inside||!M.current.clickSwirl||_)return;let t=(2*r.x-h.width)/h.height,a=-(2*r.y-h.height)/h.height;b.unshift({x:t,y:a,age:0,spin:r.vx<0?-1:1}),b.length>X&&b.pop(),B()},H=o=>{o.pointerType!=="mouse"&&(r.inside=!1)},Re=()=>{r.inside=!1},be=()=>{I=0,B()},Ee=new ResizeObserver(te);Ee.observe(m);let ke=new IntersectionObserver(o=>{N=o.some(t=>t.isIntersecting),N&&(I=0,B())});ke.observe(m),window.addEventListener("pointermove",Se,{passive:!0}),window.addEventListener("pointerdown",Me,{passive:!0}),window.addEventListener("pointerup",H,{passive:!0}),window.addEventListener("pointercancel",H,{passive:!0}),document.documentElement.addEventListener("pointerleave",Re),document.addEventListener("visibilitychange",be),te();let Fe=M.current.dpr;return G.current=()=>{let o=M.current;if(o.dpr!==Fe){Fe=o.dpr,te();return}C||j(),B()},()=>{cancelAnimationFrame(C),G.current=null,Ee.disconnect(),ke.disconnect(),window.removeEventListener("pointermove",Se),window.removeEventListener("pointerdown",Me),window.removeEventListener("pointerup",H),window.removeEventListener("pointercancel",H),document.documentElement.removeEventListener("pointerleave",Re),document.removeEventListener("visibilitychange",be),y&&e.deleteProgram(y.program),e.deleteBuffer(de),e.deleteVertexArray(Y),h.isConnected?w&&He(e,W,w):e.getExtension("WEBGL_lose_context")?.loseContext()}},[]),(0,k.useEffect)(()=>{G.current?.()}),(0,ie.jsx)("div",{ref:ce,className:`floating-lines-container${le?` ${le}`:""}`,style:{...rt,mixBlendMode:se||re?"normal":nt},...st,children:(0,ie.jsx)("canvas",{ref:fe,className:"floating-lines-canvas","aria-hidden":"true"})})},Mt=St;export{Mt as default};
