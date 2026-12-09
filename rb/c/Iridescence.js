import{a as ve}from"../chunks/chunk-LFIZQRGP.js";import{c as $,i as I,k as Be}from"../chunks/chunk-UWQYACJN.js";I();I();var x=$(Be(),1);var J=$(ve(),1),We=`#version 300 es
in vec2 aPosition;
out vec2 vUv;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`,Ke=`#version 300 es
precision highp float;
uniform vec2 uResolution;
uniform float uTime;
uniform vec3 uColor;
uniform vec2 uMouse;
uniform float uAmplitude;
uniform float uScale;
uniform float uRotation;
uniform int uDetail;
uniform float uWarp;
uniform float uHue;
uniform float uSaturation;
uniform float uBrightness;
uniform float uContrast;
uniform float uGrain;
uniform float uSeed;
uniform float uFade;
uniform float uOpacity;
uniform sampler2D uField;
uniform float uStir;
uniform vec3 uPointer;
uniform float uSheen;
uniform vec4 uSwirls[6];
in vec2 vUv;
out vec4 outColor;

vec3 hueRotate(vec3 c, float angle) {
  const vec3 k = vec3(0.57735027);
  float ca = cos(angle);
  return c * ca + cross(k, c) * sin(angle) + k * dot(k, c) * (1.0 - ca);
}

float smootherstep(float edge, float x) {
  float t = clamp(x / edge, 0.0, 1.0);
  return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
}

float hash(vec2 p) {
  p = fract(p * vec2(443.897, 441.423));
  p += dot(p, p.yx + 19.19);
  return fract((p.x + p.y) * p.x);
}

void main() {
  float mr = min(uResolution.x, uResolution.y);
  vec2 aspect = uResolution / mr;
  vec2 st = vUv - texture(uField, vUv).rg * uStir;

  for (int k = 0; k < 6; k++) {
    vec4 swirl = uSwirls[k];
    if (swirl.w == 0.0) continue;
    vec2 delta = (st - swirl.xy) * aspect;
    float angle = swirl.w * exp(-dot(delta, delta) / (swirl.z * swirl.z));
    float ca = cos(angle);
    float sa = sin(angle);
    st = swirl.xy + vec2(ca * delta.x - sa * delta.y, sa * delta.x + ca * delta.y) / aspect;
  }

  vec2 uv = (st * 2.0 - 1.0) * aspect;
  float c = cos(uRotation);
  float s = sin(uRotation);
  uv = mat2(c, -s, s, c) * uv / uScale;
  uv += (uMouse - vec2(0.5)) * uAmplitude;

  float d = -uTime * 0.5;
  float a = 0.0;
  for (int i = 0; i < 24; i++) {
    if (i >= uDetail) break;
    float fi = float(i);
    a += cos(fi - d - a * uv.x * uWarp);
    d += sin(uv.y * fi + a);
  }
  d += uTime * 0.5;
  vec3 col = vec3(cos(uv * vec2(d, a)) * 0.6 + 0.4, cos(a + d) * 0.5 + 0.5);
  col = cos(col * cos(vec3(d, a, 2.5)) * 0.5 + 0.5) * uColor;

  vec2 toPointer = (vUv - uPointer.xy) * aspect;
  col += col * uPointer.z * uSheen * 0.8 * exp(-dot(toPointer, toPointer) / 0.09);

  col = hueRotate(col, uHue);
  float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
  col = mix(vec3(luma), col, uSaturation);
  col = (col - 0.5) * uContrast + 0.5;
  col *= uBrightness;
  col += (hash(gl_FragCoord.xy + uSeed) - 0.5) * uGrain * 0.12;
  col = clamp(col, 0.0, 1.0);

  float alpha = uOpacity;
  if (uFade > 0.0) {
    vec2 px = vUv * uResolution;
    float edge = uFade * mr * 0.5;
    alpha *= smootherstep(edge, px.x) * smootherstep(edge, uResolution.x - px.x);
    alpha *= smootherstep(edge, px.y) * smootherstep(edge, uResolution.y - px.y);
  }
  outColor = vec4(col * alpha, alpha);
}`,He=48,xe=6,j=3.2,g=(f,A,F)=>Math.min(F,Math.max(A,f)),Re=(f,A,F)=>{let v=f.createShader(A);return v?(f.shaderSource(v,F),f.compileShader(v),f.getShaderParameter(v,f.COMPILE_STATUS)?v:(f.deleteShader(v),null)):null},ze=({color:f=[1,1,1],speed:A=1,amplitude:F=.1,mouseReact:v=!0,scale:we=1,detail:ge=8,rotation:Ee=0,warp:Me=1,hueShift:Te=0,saturation:ye=1,brightness:Se=1.5,contrast:Ae=1,stir:Fe=.5,sheen:Pe=.3,clickSwirl:_e=!0,grain:be=0,fade:Ue=0,opacity:Le=1,resolution:De=1,paused:Ce=!1,className:Q="",style:Ie})=>{let Z=(0,x.useRef)(null),ee=(0,x.useRef)(null),X=(0,x.useRef)(null),te={colorKey:Array.isArray(f)?f.join(","):String(f),color:f,speed:A,amplitude:F,mouseReact:v,scale:Math.max(.05,we),detail:g(Math.round(ge),1,24),rotation:Ee,warp:Me,hueShift:Te,saturation:Math.max(0,ye),brightness:Math.max(0,Se),contrast:Math.max(0,Ae),stir:Math.max(0,Fe),sheen:Math.max(0,Pe),clickSwirl:_e,grain:g(be,0,1),fade:g(Ue,0,1),opacity:g(Le,0,1),resolution:g(De,.1,2),paused:Ce},R=(0,x.useRef)(te);return R.current=te,(0,x.useEffect)(()=>{let E=Z.current,w=ee.current,e=w?.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1});if(!E||!w||!e)return;let k=Re(e,e.VERTEX_SHADER,We),O=Re(e,e.FRAGMENT_SHADER,Ke),p=e.createProgram();if(!k||!O||!p||(e.attachShader(p,k),e.attachShader(p,O),e.linkProgram(p),!e.getProgramParameter(p,e.LINK_STATUS)))return;e.useProgram(p);let oe=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,oe),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW);let re=e.getAttribLocation(p,"aPosition");e.enableVertexAttribArray(re),e.vertexAttribPointer(re,2,e.FLOAT,!1,0,0);let n={};for(let o of["uResolution","uTime","uColor","uMouse","uAmplitude","uScale","uRotation","uDetail","uWarp","uHue","uSaturation","uBrightness","uContrast","uGrain","uSeed","uFade","uOpacity","uField","uStir","uPointer","uSheen","uSwirls"])n[o]=e.getUniformLocation(p,o);let U=e.createTexture();e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,U),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.uniform1i(n.uField,0);let G=document.createElement("canvas");G.width=1,G.height=1;let M=G.getContext("2d",{willReadFrequently:!0}),B=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches??!1,u={x:.5,y:.5,px:0,py:0,inside:!1,tracked:!1},t={width:1,height:1,phase:0,mouse:[.5,.5],presence:0,color:[1,1,1],colorKey:"",cols:0,rows:0,field:new Float32Array(0),scratch:new Float32Array(0),fieldActive:!1,swirls:[],seed:0},N=new Float32Array(xe*4),T=0,P=0,L=!0,W=!0,Xe=o=>{if(o.colorKey===t.colorKey)return;if(t.colorKey=o.colorKey,Array.isArray(o.color)){t.color=[0,1,2].map(s=>g(Number(o.color[s]??1),0,1));return}if(!M)return;M.clearRect(0,0,1,1),M.fillStyle="#ffffff",M.fillStyle=String(o.color),M.fillRect(0,0,1,1);let[r,a,i]=M.getImageData(0,0,1,1).data;t.color=[r/255,a/255,i/255]},ke=()=>{let o=He,r=g(Math.round(o*t.height/t.width),6,96);o===t.cols&&r===t.rows||(t.cols=o,t.rows=r,t.field=new Float32Array(o*r*2),t.scratch=new Float32Array(o*r*2),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,U),e.texImage2D(e.TEXTURE_2D,0,e.RG16F,o,r,0,e.RG,e.FLOAT,t.field))},Oe=(o,r,a,i)=>{let{cols:s,rows:d,field:h}=t,c=.22,m=t.width/t.height,_=Math.max(0,Math.floor((o-c/m)*s)),z=Math.min(s-1,Math.ceil((o+c/m)*s)),q=Math.max(0,Math.floor((r-c)*d)),V=Math.min(d-1,Math.ceil((r+c)*d));for(let S=q;S<=V;S++)for(let l=_;l<=z;l++){let D=((l+.5)/s-o)*m,fe=(S+.5)/d-r,b=1-(D*D+fe*fe)/(c*c);if(b<=0)continue;let C=(S*s+l)*2,de=h[C]+a*b*b*3.2,me=h[C+1]+i*b*b*3.2,Y=Math.hypot(de,me),he=.4,pe=Y>0?he*Math.tanh(Y/he)/Y:0;h[C]=de*pe,h[C+1]=me*pe}t.fieldActive=!0},Ge=o=>{let{cols:r,rows:a,field:i,scratch:s}=t,d=Math.exp(-o*1.4),h=0;for(let c=0;c<a;c++)for(let m=0;m<r;m++){let _=(c*r+m)*2,z=(c*r+Math.max(0,m-1))*2,q=(c*r+Math.min(r-1,m+1))*2,V=(Math.max(0,c-1)*r+m)*2,S=(Math.min(a-1,c+1)*r+m)*2;for(let l=0;l<2;l++){let D=(i[_+l]*12+i[z+l]+i[q+l]+i[V+l]+i[S+l])/16;s[_+l]=D*d,h=Math.max(h,Math.abs(s[_+l]))}}i.set(s),h<4e-4&&(i.fill(0),t.fieldActive=!1)},K=()=>{let o=R.current;Xe(o),ke(),e.viewport(0,0,w.width,w.height),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,U),e.texSubImage2D(e.TEXTURE_2D,0,0,0,t.cols,t.rows,e.RG,e.FLOAT,t.field),N.fill(0),t.swirls.forEach((r,a)=>{let i=.21*(1+.4*r.age),s=Math.exp(-r.age*1.35)-Math.exp(-r.age*10),d=Math.min(1,(j-r.age)/.8);N.set([r.x,r.y,i,3*s*d*(.21/i)**2],a*4)}),e.uniform2f(n.uResolution,t.width,t.height),e.uniform1f(n.uTime,t.phase),e.uniform3f(n.uColor,t.color[0],t.color[1],t.color[2]),e.uniform2f(n.uMouse,t.mouse[0],t.mouse[1]),e.uniform1f(n.uAmplitude,o.amplitude),e.uniform1f(n.uScale,o.scale),e.uniform1f(n.uRotation,o.rotation*Math.PI/180),e.uniform1i(n.uDetail,o.detail),e.uniform1f(n.uWarp,o.warp),e.uniform1f(n.uHue,o.hueShift*Math.PI/180),e.uniform1f(n.uSaturation,o.saturation),e.uniform1f(n.uBrightness,o.brightness),e.uniform1f(n.uContrast,o.contrast),e.uniform1f(n.uGrain,o.grain),e.uniform1f(n.uSeed,t.seed),e.uniform1f(n.uFade,o.fade),e.uniform1f(n.uOpacity,o.opacity),e.uniform1f(n.uStir,o.mouseReact?o.stir:0),e.uniform3f(n.uPointer,u.x,u.y,o.mouseReact?t.presence:0),e.uniform1f(n.uSheen,o.sheen),e.uniform4fv(n.uSwirls,N),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),e.drawArrays(e.TRIANGLES,0,3)},ie=o=>{if(T=0,!W||!L)return;let r=R.current,a=P?Math.min(.05,(o-P)/1e3):1/60;P=o;let i=!r.paused&&!B;i&&(t.phase+=a*r.speed);let s=r.mouseReact&&u.tracked?[u.x,u.y]:[.5,.5],d=1-Math.exp(-a*5);t.mouse[0]+=(s[0]-t.mouse[0])*d,t.mouse[1]+=(s[1]-t.mouse[1])*d,t.presence+=((u.inside?1:0)-t.presence)*(1-Math.exp(-a*4)),t.fieldActive&&Ge(a),t.swirls=t.swirls.filter(c=>(c.age+=a)<j),r.grain>0&&i&&(t.seed=Math.floor(o/42)%997),K();let h=Math.abs(s[0]-t.mouse[0])>5e-4||Math.abs(s[1]-t.mouse[1])>5e-4||Math.abs((u.inside?1:0)-t.presence)>.002;i||h||t.fieldActive||t.swirls.length?T=requestAnimationFrame(ie):P=0},y=()=>{T||!W||!L||(T=requestAnimationFrame(ie))},ae=o=>{let r=E.getBoundingClientRect();return{x:(o.clientX-r.left)/Math.max(1,r.width),y:1-(o.clientY-r.top)/Math.max(1,r.height)}},ne=o=>{let r=R.current,{x:a,y:i}=ae(o),s=a>=0&&a<=1&&i>=0&&i<=1;s&&r.mouseReact&&!B&&u.inside&&r.stir>0&&Oe(a,i,a-u.x,i-u.y),u.x=a,u.y=i,u.inside=s,s&&(u.tracked=!0),y()},se=()=>{u.inside=!1,y()},ce=o=>{if(!R.current.clickSwirl||B)return;let{x:a,y:i}=ae(o);if(!(a<0||a>1||i<0||i>1)){if(t.swirls.length>=xe){if(t.swirls[0].age<j-.4)return;t.swirls.shift()}t.swirls.push({x:a,y:i,age:0}),y()}},H=()=>{let o=R.current,r=Math.min(window.devicePixelRatio||1,2)*o.resolution;t.width=Math.max(1,E.clientWidth),t.height=Math.max(1,E.clientHeight),w.width=Math.max(1,Math.round(t.width*r)),w.height=Math.max(1,Math.round(t.height*r)),K(),y()};X.current=()=>{let o=Math.min(window.devicePixelRatio||1,2)*R.current.resolution;w.width!==Math.max(1,Math.round(t.width*o))?H():T||K(),y()};let ue=new ResizeObserver(H);ue.observe(E);let le=new IntersectionObserver(o=>{L=o.some(r=>r.isIntersecting),L&&(P=0,y())});return le.observe(E),window.addEventListener("pointermove",ne,{passive:!0}),window.addEventListener("pointerdown",ce,{passive:!0}),document.documentElement.addEventListener("pointerleave",se),H(),()=>{W=!1,cancelAnimationFrame(T),X.current=null,ue.disconnect(),le.disconnect(),window.removeEventListener("pointermove",ne),window.removeEventListener("pointerdown",ce),document.documentElement.removeEventListener("pointerleave",se),e.deleteTexture(U),e.deleteBuffer(oe),e.deleteProgram(p),e.deleteShader(k),e.deleteShader(O)}},[]),(0,x.useEffect)(()=>{X.current?.()}),(0,J.jsx)("div",{ref:Z,className:`iridescence-container${Q?` ${Q}`:""}`,style:Ie,children:(0,J.jsx)("canvas",{ref:ee,className:"iridescence-canvas","aria-hidden":"true"})})},qe=ze;export{qe as default};
