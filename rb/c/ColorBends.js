import{A as ne,C as te,E as re,F as oe,j as K,l as m,m as L,s as Q,t as Z,v as ee}from"../chunks/chunk-ICRY6DPV.js";import{a as J}from"../chunks/chunk-LFIZQRGP.js";import{c as O,i as h,k as we}from"../chunks/chunk-UWQYACJN.js";h();h();var o=O(we(),1);var ae=O(J(),1),w=8,ye=`
#define MAX_COLORS ${w}
uniform vec2 uCanvas;
uniform float uTime;
uniform float uSpeed;
uniform vec2 uRot;
uniform int uColorCount;
uniform vec3 uColors[MAX_COLORS];
uniform int uTransparent;
uniform float uScale;
uniform float uFrequency;
uniform float uWarpStrength;
uniform vec2 uPointer; // in NDC [-1,1]
uniform float uMouseInfluence;
uniform float uParallax;
uniform float uNoise;
uniform int uIterations;
uniform float uIntensity;
uniform float uBandWidth;
varying vec2 vUv;

void main() {
  float t = uTime * uSpeed;
  vec2 p = vUv * 2.0 - 1.0;
  p += uPointer * uParallax * 0.1;
  vec2 rp = vec2(p.x * uRot.x - p.y * uRot.y, p.x * uRot.y + p.y * uRot.x);
  vec2 q = vec2(rp.x * (uCanvas.x / uCanvas.y), rp.y);
  q /= max(uScale, 0.0001);
  q /= 0.5 + 0.2 * dot(q, q);
  q += 0.2 * cos(t) - 7.56;
  vec2 shift = vec2(0.2 * cos(t) - 7.56);
  vec2 toward = (uPointer - rp);
  q += toward * uMouseInfluence * 0.2;

    for (int j = 0; j < 5; j++) {
      if (j >= uIterations - 1) break;
      vec2 rr = sin(1.5 * (q.yx * uFrequency) + 2.0 * cos(q * uFrequency));
      q += (rr - q) * 0.15;
      shift *= 0.85;
    }

    vec3 col = vec3(0.0);
    float a = 1.0;

    if (uColorCount > 0) {
      vec2 s = q;
      vec3 sumCol = vec3(0.0);
      float cover = 0.0;
      for (int i = 0; i < MAX_COLORS; ++i) {
            if (i >= uColorCount) break;
            s -= 0.01;
            vec2 r = sin(1.5 * (s.yx * uFrequency) + 2.0 * cos(s * uFrequency));
            float m0 = length(r + sin(5.0 * r.y * uFrequency - 3.0 * t + float(i)) / 4.0);
            float kBelow = clamp(uWarpStrength, 0.0, 1.0);
            float kMix = pow(kBelow, 0.3); // strong response across 0..1
            float gain = 1.0 + max(uWarpStrength - 1.0, 0.0); // allow >1 to amplify displacement
            vec2 disp = (r - s) * kBelow;
            vec2 warped = s + disp * gain;
            float spare = 1.0 - kBelow * gain;
            if (spare != 0.0) warped -= shift * spare;
            float m1 = length(warped + sin(5.0 * warped.y * uFrequency - 3.0 * t + float(i)) / 4.0);
            float m = mix(m0, m1, kMix);
            float w = 1.0 - exp(-uBandWidth / exp(uBandWidth * m));
            sumCol += uColors[i] * w;
            cover = max(cover, w);
      }
      col = clamp(sumCol, 0.0, 1.0);
      a = uTransparent > 0 ? cover : 1.0;
    } else {
        vec2 s = q;
        for (int k = 0; k < 3; ++k) {
            s -= 0.01;
            vec2 r = sin(1.5 * (s.yx * uFrequency) + 2.0 * cos(s * uFrequency));
            float m0 = length(r + sin(5.0 * r.y * uFrequency - 3.0 * t + float(k)) / 4.0);
            float kBelow = clamp(uWarpStrength, 0.0, 1.0);
            float kMix = pow(kBelow, 0.3);
            float gain = 1.0 + max(uWarpStrength - 1.0, 0.0);
            vec2 disp = (r - s) * kBelow;
            vec2 warped = s + disp * gain;
            float spare = 1.0 - kBelow * gain;
            if (spare != 0.0) warped -= shift * spare;
            float m1 = length(warped + sin(5.0 * warped.y * uFrequency - 3.0 * t + float(k)) / 4.0);
            float m = mix(m0, m1, kMix);
            col[k] = 1.0 - exp(-uBandWidth / exp(uBandWidth * m));
        }
        a = uTransparent > 0 ? max(max(col.r, col.g), col.b) : 1.0;
    }

    col *= uIntensity;

    if (uNoise > 0.0001) {
      float n = fract(sin(dot(gl_FragCoord.xy + vec2(uTime), vec2(12.9898, 78.233))) * 43758.5453123);
      col += (n - 0.5) * uNoise;
      col = clamp(col, 0.0, 1.0);
    }

    vec3 rgb = (uTransparent > 0) ? col * a : col;
    gl_FragColor = vec4(rgb, a);
}
`,Ee=`
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 1.0);
}
`;function ue({className:ie,style:se,rotation:g=90,speed:y=.2,colors:A=[],transparent:v=!0,autoRotate:E=0,scale:R=1,frequency:C=1,warpStrength:x=1,mouseInfluence:q=1,parallax:T=.5,noise:S=.15,iterations:k=1,intensity:I=1.5,bandWidth:M=6}){let b=(0,o.useRef)(null),V=(0,o.useRef)(null),c=(0,o.useRef)(null),B=(0,o.useRef)(null),F=(0,o.useRef)(null),z=(0,o.useRef)(g),N=(0,o.useRef)(E),_=(0,o.useRef)(new m(0,0)),le=(0,o.useRef)(new m(0,0)),ce=(0,o.useRef)(8),X={speed:y,scale:R,frequency:C,warpStrength:x,mouseInfluence:q,parallax:T,noise:S,iterations:k,intensity:I,bandWidth:M,transparent:v},U=(0,o.useRef)(X);return U.current=X,(0,o.useEffect)(()=>{let e=b.current,n=U.current,l=new ee,i=new te(-1,1,1,-1,0,1),u=new ne(2,2),t=Array.from({length:w},()=>new L(0,0,0)),a=new Z({vertexShader:Ee,fragmentShader:ye,uniforms:{uCanvas:{value:new m(1,1)},uTime:{value:0},uSpeed:{value:n.speed},uRot:{value:new m(1,0)},uColorCount:{value:0},uColors:{value:t},uTransparent:{value:n.transparent?1:0},uScale:{value:n.scale},uFrequency:{value:n.frequency},uWarpStrength:{value:n.warpStrength},uPointer:{value:new m(0,0)},uMouseInfluence:{value:n.mouseInfluence},uParallax:{value:n.parallax},uNoise:{value:n.noise},uIterations:{value:n.iterations},uIntensity:{value:n.intensity},uBandWidth:{value:n.bandWidth}},premultipliedAlpha:!0,transparent:!0});B.current=a;let fe=new Q(u,a);l.add(fe);let r=new oe({antialias:!1,powerPreference:"high-performance",alpha:!0});V.current=r,r.outputColorSpace=K,r.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),r.setClearColor(0,n.transparent?0:1),r.domElement.style.width="100%",r.domElement.style.height="100%",r.domElement.style.display="block",e.appendChild(r.domElement);let me=new re,d=()=>{let s=e.clientWidth||1,f=e.clientHeight||1;r.setSize(s,f,!1),a.uniforms.uCanvas.value.set(s,f),r.render(l,i)};if(d(),"ResizeObserver"in window){let s=new ResizeObserver(d);s.observe(e),F.current=s}else window.addEventListener("resize",d);let H=0,P=!0,p=!1,W=()=>{if(c.current=null,!P||document.hidden)return;let s=me.getDelta(),f=p?0:s;p=!1,H+=f,a.uniforms.uTime.value=H;let $=(z.current%360+N.current*H)*Math.PI/180,ve=Math.cos($),de=Math.sin($);a.uniforms.uRot.value.set(ve,de);let Y=le.current,pe=_.current,he=Math.min(1,f*ce.current);Y.lerp(pe,he),a.uniforms.uPointer.value.copy(Y),r.render(l,i),c.current=requestAnimationFrame(W)},j=()=>{c.current!==null||!P||document.hidden||(p=!0,c.current=requestAnimationFrame(W))},G=()=>{document.hidden||(p=!0,j())},D=new IntersectionObserver(s=>{P=s.some(f=>f.isIntersecting),j()});return D.observe(e),document.addEventListener("visibilitychange",G),c.current=requestAnimationFrame(W),()=>{c.current!==null&&cancelAnimationFrame(c.current),D.disconnect(),document.removeEventListener("visibilitychange",G),F.current?F.current.disconnect():window.removeEventListener("resize",d),u.dispose(),a.dispose(),r.dispose(),r.forceContextLoss(),r.domElement&&r.domElement.parentElement===e&&e.removeChild(r.domElement)}},[]),(0,o.useEffect)(()=>{let e=B.current,n=V.current;if(!e)return;z.current=g,N.current=E,e.uniforms.uSpeed.value=y,e.uniforms.uScale.value=R,e.uniforms.uFrequency.value=C,e.uniforms.uWarpStrength.value=x,e.uniforms.uMouseInfluence.value=q,e.uniforms.uParallax.value=T,e.uniforms.uNoise.value=S,e.uniforms.uIterations.value=k,e.uniforms.uIntensity.value=I,e.uniforms.uBandWidth.value=M;let l=u=>{let t=u.replace("#","").trim(),a=t.length===3?[parseInt(t[0]+t[0],16),parseInt(t[1]+t[1],16),parseInt(t[2]+t[2],16)]:[parseInt(t.slice(0,2),16),parseInt(t.slice(2,4),16),parseInt(t.slice(4,6),16)];return new L(a[0]/255,a[1]/255,a[2]/255)},i=(A||[]).filter(Boolean).slice(0,w).map(l);for(let u=0;u<w;u++){let t=e.uniforms.uColors.value[u];u<i.length?t.copy(i[u]):t.set(0,0,0)}e.uniforms.uColorCount.value=i.length,e.uniforms.uTransparent.value=v?1:0,n&&n.setClearColor(0,v?0:1)},[g,E,y,R,C,x,q,T,S,k,I,M,A,v]),(0,o.useEffect)(()=>{let e=B.current,n=b.current;if(!e||!n)return;let l=i=>{let u=n.getBoundingClientRect(),t=(i.clientX-u.left)/(u.width||1)*2-1,a=-((i.clientY-u.top)/(u.height||1)*2-1);_.current.set(t,a)};return n.addEventListener("pointermove",l),()=>{n.removeEventListener("pointermove",l)}},[]),(0,ae.jsx)("div",{ref:b,className:`color-bends-container ${ie}`,style:se})}export{ue as default};
