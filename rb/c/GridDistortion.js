import{a as ye}from"../chunks/chunk-LFIZQRGP.js";import{c as j,i as z,k as We}from"../chunks/chunk-UWQYACJN.js";z();z();var g=j(We(),1);var ee=j(ye(),1),He=`#version 300 es
in vec2 aPosition;
out vec2 vUv;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`,Ye=`#version 300 es
precision highp float;
uniform sampler2D uImage;
uniform sampler2D uField;
uniform vec2 uGrid;
uniform vec2 uCover;
uniform float uSoftness;
uniform float uChroma;
uniform float uReveal;
in vec2 vUv;
out vec4 outColor;

vec2 fieldAt(ivec2 cell) {
  return texelFetch(uField, clamp(cell, ivec2(0), ivec2(uGrid) - 1), 0).rg;
}

vec3 sampleImage(vec2 uv) {
  return texture(uImage, (uv - 0.5) * uCover + 0.5).rgb;
}

void main() {
  vec2 uv = vec2(vUv.x, 1.0 - vUv.y);
  vec2 g = uv * uGrid;
  vec2 blocky = fieldAt(ivec2(floor(g)));
  vec2 p = g - 0.5;
  ivec2 base = ivec2(floor(p));
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  vec2 soft = mix(
    mix(fieldAt(base), fieldAt(base + ivec2(1, 0)), f.x),
    mix(fieldAt(base + ivec2(0, 1)), fieldAt(base + ivec2(1, 1)), f.x),
    f.y
  );
  vec2 shift = mix(blocky, soft, uSoftness);
  float spread = uChroma * 0.35;
  vec3 color = vec3(
    sampleImage(uv - shift * (1.0 + spread)).r,
    sampleImage(uv - shift).g,
    sampleImage(uv - shift * (1.0 - spread)).b
  );
  outColor = vec4(color * uReveal, uReveal);
}`,ze=["drag","push","swirl"],Ve=18,Ie=1.6,I=(m,A,w)=>Math.min(w,Math.max(A,m)),Pe=(m,A,w)=>{let c=Math.imul(m,668265261)^Math.imul(A,374761393)^Math.imul(w,739982445);return c=Math.imul(c^c>>>15,2246822507),c=Math.imul(c^c>>>13,3266489909),((c^c>>>16)>>>0)/2147483648-1},De=(m,A,w)=>{let c=m.createShader(A);return c?(m.shaderSource(c,w),m.compileShader(c),m.getShaderParameter(c,m.COMPILE_STATUS)?c:(m.deleteShader(c),null)):null},$e=({imageSrc:m,grid:A=15,radius:w=.18,strength:c=.15,relaxation:Xe=.96,mode:te="drag",softness:Fe=0,chroma:Se=0,idle:Le=.3,clickRipple:Ge=!0,intro:Ce=!0,className:oe="",style:Ne})=>{let re=(0,g.useRef)(null),ne=(0,g.useRef)(null),O=(0,g.useRef)(null),ie={grid:I(Math.round(A),2,120),radius:I(w,.01,1),strength:Math.max(0,c),relaxation:I(Xe,0,.995),mode:ze.includes(te)?te:"drag",softness:I(Fe,0,1),chroma:I(Se,0,2),idle:I(Le,0,1),clickRipple:Ge,intro:Ce},_=(0,g.useRef)(ie);return _.current=ie,(0,g.useEffect)(()=>{let U=re.current,P=ne.current,e=P?.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1});if(!U||!P||!e)return;let V=De(e,e.VERTEX_SHADER,He),$=De(e,e.FRAGMENT_SHADER,Ye),p=e.createProgram();if(!V||!$||!p||(e.attachShader(p,V),e.attachShader(p,$),e.linkProgram(p),!e.getProgramParameter(p,e.LINK_STATUS)))return;e.useProgram(p);let ae=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,ae),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW);let se=e.getAttribLocation(p,"aPosition");e.enableVertexAttribArray(se),e.vertexAttribPointer(se,2,e.FLOAT,!1,0,0);let x={};for(let o of["uImage","uField","uGrid","uCover","uSoftness","uChroma","uReveal"])x[o]=e.getUniformLocation(p,o);e.uniform1i(x.uImage,0),e.uniform1i(x.uField,1);let K=e.createTexture();e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,K),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,new Uint8Array([0,0,0,0])),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.MIRRORED_REPEAT),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.MIRRORED_REPEAT),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR);let ce=e.createTexture();e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,ce),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE);let G=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches??!1,l={x:0,y:0,px:0,py:0,inside:!1},t={width:1,height:1,cols:0,rows:0,sim:new Float32Array(0),out:new Float32Array(0),ripples:[],time:0,reveal:0,loaded:!1,imageAspect:1,request:0,lastMove:-10,phantom:1},C=0,N=0,k=!0,W=!0,J=()=>{let o=_.current.grid,n=Math.max(1,Math.round(o*t.height/t.width));o===t.cols&&n===t.rows||(t.cols=o,t.rows=n,t.sim=new Float32Array(o*n*2),t.out=new Float32Array(o*n*2),e.activeTexture(e.TEXTURE1),e.texImage2D(e.TEXTURE_2D,0,e.RG32F,o,n,0,e.RG,e.FLOAT,t.out))},Be=()=>{let{sim:o,cols:n,rows:r,width:i,height:a}=t,d=Math.min(i,a)*.12;for(let u=0;u<r;u++)for(let h=0;h<n;h++){let f=(u*n+h)*2;o[f]=Pe(h+1,u+1,11)*d/i,o[f+1]=Pe(h+1,u+1,23)*d/a}},le=(o,n,r,i,a,d)=>{let{sim:u,cols:h,rows:f,width:s,height:v}=t,E=Math.max(1,o.radius*s),M=s/h,T=v/f,b=Math.hypot(i,a),q=(.25+o.strength)*.4*s,Q=Math.max(0,Math.floor((n-E)/M)),X=Math.min(h-1,Math.floor((n+E)/M)),F=Math.max(0,Math.floor((r-E)/T)),H=Math.min(f-1,Math.floor((r+E)/T));for(let y=F;y<=H;y++)for(let R=Q;R<=X;R++){let S=(R+.5)*M-n,B=(y+.5)*T-r,L=Math.hypot(S,B);if(L>=E)continue;let Re=1-(L/E)**2,ge=o.strength*Ve*d*Re*Re,xe=i,Me=a;if(o.mode!=="drag"){let Ue=L>0?S/L:0,be=L>0?B/L:0;xe=o.mode==="push"?Ue*b:-be*b,Me=o.mode==="push"?be*b:Ue*b}let Y=(y*h+R)*2,Ae=u[Y]*s+xe*ge,we=u[Y+1]*v+Me*ge,Z=Math.hypot(Ae,we),_e=Z>0?q*Math.tanh(Z/q)/Z:0;u[Y]=Ae*_e/s,u[Y+1]=we*_e/v}},ue=o=>[t.width*(.5+.34*Math.sin(o*.43)+.08*Math.sin(o*1.21+1.7)),t.height*(.5+.3*Math.sin(o*.61+.9)+.08*Math.cos(o*1.03+.4))],Oe=(o,n)=>{let{sim:r}=t,i=Math.pow(o.relaxation,n*60),a=0;for(let s=0;s<r.length;s++)r[s]*=i,Math.abs(r[s])<1e-5?r[s]=0:a=Math.max(a,Math.abs(r[s]));if(o.strength<=0)return a;let d=l.x-l.px,u=l.y-l.py;l.px=l.x,l.py=l.y,l.inside&&(d||u)&&(t.lastMove=t.time,le(o,l.x,l.y,d,u,1),a=Math.max(a,.001));let h=G?0:o.idle,f=t.time-t.lastMove>2.5;if(t.phantom=I(t.phantom+(f?n:-n*3),0,1),h>0&&t.phantom>0){let[s,v]=ue(t.time),[E,M]=ue(t.time-n);le(o,s,v,s-E,v-M,h*.6*t.phantom*t.phantom)}return a},he=o=>{let{sim:n,out:r,cols:i,rows:a,width:d,height:u,time:h}=t;if(r.set(n),t.ripples.length){let f=d/i,s=u/a,v=Math.hypot(d,u),E=Math.max(f,s)*1.2+v*.03,M=d*(.03+o.strength*.3);t.ripples=t.ripples.filter(T=>h-T.start<Ie);for(let T of t.ripples){let b=(h-T.start)/Ie,q=b*v*.75,Q=(1-b)**2;for(let X=0;X<a;X++)for(let F=0;F<i;F++){let H=(F+.5)*f-T.x,y=(X+.5)*s-T.y,R=Math.hypot(H,y),S=Math.exp(-(((R-q)/E)**2))*Q;if(S<.002||R===0)continue;let B=(X*i+F)*2;r[B]+=H/R*(S*M/d),r[B+1]+=y/R*(S*M/u)}}}},me=()=>{let{width:o,height:n}=t,r=o/n,i=r>t.imageAspect?[1,t.imageAspect/r]:[r/t.imageAspect,1];e.viewport(0,0,P.width,P.height),e.activeTexture(e.TEXTURE1),e.texSubImage2D(e.TEXTURE_2D,0,0,0,t.cols,t.rows,e.RG,e.FLOAT,t.out);let a=_.current;e.uniform2f(x.uGrid,t.cols,t.rows),e.uniform2f(x.uCover,i[0],i[1]),e.uniform1f(x.uSoftness,a.softness),e.uniform1f(x.uChroma,a.chroma),e.uniform1f(x.uReveal,t.reveal),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),e.drawArrays(e.TRIANGLES,0,3)},de=o=>{if(C=0,!W||!k)return;let n=_.current,r=N?Math.min(.05,(o-N)/1e3):1/60;N=o,t.time+=r,J(),t.loaded&&(t.reveal=G?1:Math.min(1,t.reveal+r/.6));let i=Oe(n,r);he(n),me(),i>0||t.ripples.length>0||n.idle>0&&!G||t.reveal<1?C=requestAnimationFrame(de):N=0},D=()=>{C||!W||!k||(C=requestAnimationFrame(de))},ke=o=>{let n=++t.request;if(!o)return;let r=new Image;r.crossOrigin="anonymous",r.decoding="async",r.onload=()=>{!W||n!==t.request||(e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,K),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,r),e.generateMipmap(e.TEXTURE_2D),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),t.imageAspect=r.naturalWidth/Math.max(1,r.naturalHeight),J(),_.current.intro&&!G&&Be(),t.loaded=!0,D())},r.src=o},fe=o=>{let n=U.getBoundingClientRect(),r=o.clientX-n.left,i=o.clientY-n.top,a=r>=0&&i>=0&&r<=n.width&&i<=n.height;a&&!l.inside&&(l.px=r,l.py=i),l.x=r,l.y=i,l.inside=a,a&&D()},Ee=o=>{if(!_.current.clickRipple||G)return;let n=U.getBoundingClientRect(),r=o.clientX-n.left,i=o.clientY-n.top;r<0||i<0||r>n.width||i>n.height||(t.ripples.push({x:r,y:i,start:t.time}),t.ripples.length>4&&t.ripples.shift(),D())},pe=()=>{let o=Math.min(window.devicePixelRatio||1,2);t.width=Math.max(1,U.clientWidth),t.height=Math.max(1,U.clientHeight),P.width=Math.round(t.width*o),P.height=Math.round(t.height*o),J(),he(_.current),me(),D()};O.current={load:ke,wake:D};let ve=new ResizeObserver(pe);ve.observe(U);let Te=new IntersectionObserver(o=>{k=o.some(n=>n.isIntersecting),k&&(N=0,D())});return Te.observe(U),window.addEventListener("pointermove",fe,{passive:!0}),window.addEventListener("pointerdown",Ee,{passive:!0}),pe(),()=>{W=!1,cancelAnimationFrame(C),O.current=null,ve.disconnect(),Te.disconnect(),window.removeEventListener("pointermove",fe),window.removeEventListener("pointerdown",Ee),e.deleteTexture(K),e.deleteTexture(ce),e.deleteBuffer(ae),e.deleteProgram(p),e.deleteShader(V),e.deleteShader($)}},[]),(0,g.useEffect)(()=>{O.current?.load(m)},[m]),(0,g.useEffect)(()=>{O.current?.wake()}),(0,ee.jsx)("div",{ref:re,className:`distortion-container${oe?` ${oe}`:""}`,style:Ne,children:(0,ee.jsx)("canvas",{ref:ne,className:"distortion-container__canvas","aria-hidden":"true"})})},Ke=$e;export{Ke as default};
