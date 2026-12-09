import{a as L,b as P,c as k,d as U,f as b}from"../chunks/chunk-NA4ZJ32F.js";import{a as N}from"../chunks/chunk-LFIZQRGP.js";import{c as I,i as E,k as Y}from"../chunks/chunk-UWQYACJN.js";E();E();var R=I(Y(),1);var _=I(N(),1);function O(a){let l=a.replace("#","");return[parseInt(l.slice(0,2),16)/255,parseInt(l.slice(2,4),16)/255,parseInt(l.slice(4,6),16)/255]}function V(a=256){let l=new Uint8Array(a*a*4);function p(s,c,n){let o=s*374761393+c*668265263+n*1274126177;return o=Math.imul(o^o>>>13,1274126177),((o^o>>>16)>>>0)/4294967296}function d(s,c,n,o){let m=s/a*n,v=c/a*n,r=Math.floor(m),i=Math.floor(v),t=m-r,f=v-i,e=n|0,M=p((r%e+e)%e,(i%e+e)%e,o),g=p(((r+1)%e+e)%e,(i%e+e)%e,o),u=p((r%e+e)%e,((i+1)%e+e)%e,o),y=p(((r+1)%e+e)%e,((i+1)%e+e)%e,o);return M*(1-t)*(1-f)+g*t*(1-f)+u*(1-t)*f+y*t*f}for(let s=0;s<a;s++)for(let c=0;c<a;c++){let n=0,o=.4,m=0;for(let i=0;i<8;i++){let t=32*(1<<i);n+=o*d(c,s,t,i*31),m+=o,o*=.65}n/=m,n=(n-.5)*2.2+.5,n=Math.max(0,Math.min(1,n));let v=Math.round(n*255),r=(s*a+c)*4;l[r]=v,l[r+1]=v,l[r+2]=v,l[r+3]=255}return l}var X=`
attribute vec2 uv;
attribute vec2 position;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0, 1);
}
`,q=`
precision highp float;

uniform float uTime;
uniform vec3 uResolution;
uniform sampler2D uNoiseTexture;
uniform float uPupilSize;
uniform float uIrisWidth;
uniform float uGlowIntensity;
uniform float uIntensity;
uniform float uScale;
uniform float uNoiseScale;
uniform vec2 uMouse;
uniform float uPupilFollow;
uniform float uFlameSpeed;
uniform vec3 uEyeColor;
uniform vec3 uBgColor;
uniform bool uLightMode;

void main() {
  vec2 uv = (gl_FragCoord.xy * 2.0 - uResolution.xy) / uResolution.y;
  uv /= uScale;
  float ft = uTime * uFlameSpeed;

  float polarRadius = length(uv) * 2.0;
  float polarAngle = (2.0 * atan(uv.x, uv.y)) / 6.28 * 0.3;
  vec2 polarUv = vec2(polarRadius, polarAngle);

  vec4 noiseA = texture2D(uNoiseTexture, polarUv * vec2(0.2, 7.0) * uNoiseScale + vec2(-ft * 0.1, 0.0));
  vec4 noiseB = texture2D(uNoiseTexture, polarUv * vec2(0.3, 4.0) * uNoiseScale + vec2(-ft * 0.2, 0.0));
  vec4 noiseC = texture2D(uNoiseTexture, polarUv * vec2(0.1, 5.0) * uNoiseScale + vec2(-ft * 0.1, 0.0));

  float distanceMask = 1.0 - length(uv);

  // Inner ring
  float innerRing = clamp(-1.0 * ((distanceMask - 0.7) / uIrisWidth), 0.0, 1.0);
  innerRing = (innerRing * distanceMask - 0.2) / 0.28;
  innerRing += noiseA.r - 0.5;
  innerRing *= 1.3;
  innerRing = clamp(innerRing, 0.0, 1.0);

  float outerRing = clamp(-1.0 * ((distanceMask - 0.5) / 0.2), 0.0, 1.0);
  outerRing = (outerRing * distanceMask - 0.1) / 0.38;
  outerRing += noiseC.r - 0.5;
  outerRing *= 1.3;
  outerRing = clamp(outerRing, 0.0, 1.0);

  innerRing += outerRing;

  // Inner eye
  float innerEye = distanceMask - 0.1 * 2.0;
  innerEye *= noiseB.r * 2.0;

  // Pupil with cursor tracking
  vec2 pupilOffset = uMouse * uPupilFollow * 0.12;
  vec2 pupilUv = uv - pupilOffset;
  float pupil = 1.0 - length(pupilUv * vec2(9.0, 2.3));
  pupil *= uPupilSize;
  pupil = clamp(pupil, 0.0, 1.0);
  pupil /= 0.35;

  // Outer eye
  float outerEyeGlow = 1.0 - length(uv * vec2(0.5, 1.5));
  outerEyeGlow = clamp(outerEyeGlow + 0.5, 0.0, 1.0);
  outerEyeGlow += noiseC.r - 0.5;
  float outerBgGlow = outerEyeGlow;
  outerEyeGlow = pow(outerEyeGlow, 2.0);
  outerEyeGlow += distanceMask;
  outerEyeGlow *= uGlowIntensity;
  outerEyeGlow = clamp(outerEyeGlow, 0.0, 1.0);
  outerEyeGlow *= pow(1.0 - distanceMask, 2.0) * 2.5;

  // Outer eye bg glow
  outerBgGlow += distanceMask;
  outerBgGlow = pow(outerBgGlow, 0.5);
  outerBgGlow *= 0.15;

  vec3 eyeEnergy = uEyeColor * uIntensity * clamp(max(innerRing + innerEye, outerEyeGlow + outerBgGlow) - pupil, 0.0, 3.0);
  vec3 color;
  if (uLightMode) {
    vec3 mapped = vec3(1.0) - exp(-max(eyeEnergy, vec3(0.0)) * 1.3);
    float energy = clamp(max(mapped.r, max(mapped.g, mapped.b)), 0.0, 1.0);
    vec3 hue = mapped / max(energy, 0.0001);
    hue = pow(clamp(hue, 0.0, 1.0), vec3(1.2));
    color = mix(uBgColor, hue, smoothstep(0.02, 0.82, energy) * 0.96);
  } else {
    color = eyeEnergy + uBgColor;
  }

  gl_FragColor = vec4(color, 1.0);
}
`;function D({eyeColor:a="#FF6F37",intensity:l=1.5,pupilSize:p=.6,irisWidth:d=.25,glowIntensity:s=.35,scale:c=.8,noiseScale:n=1,pupilFollow:o=1,flameSpeed:m=1,backgroundColor:v="#000000",lightMode:r=!1}){let i=(0,R.useRef)(null);return(0,R.useEffect)(()=>{if(!i.current)return;let t=i.current,f=new P({alpha:!0,premultipliedAlpha:!1}),e=f.gl;e.clearColor(0,0,0,0);let M=V(256),g=new U(e,{image:M,width:256,height:256,generateMipmaps:!1,flipY:!1});g.minFilter=e.LINEAR,g.magFilter=e.LINEAR,g.wrapS=e.REPEAT,g.wrapT=e.REPEAT;let u={x:0,y:0,tx:0,ty:0};function y(w){let x=t.getBoundingClientRect();u.tx=(w.clientX-x.left)/x.width*2-1,u.ty=-((w.clientY-x.top)/x.height*2-1)}function C(){u.tx=0,u.ty=0}t.addEventListener("mousemove",y),t.addEventListener("mouseleave",C);let h;function S(){f.setSize(t.offsetWidth,t.offsetHeight),h&&(h.uniforms.uResolution.value=[e.canvas.width,e.canvas.height,e.canvas.width/e.canvas.height])}let G=!1,T=()=>{G=!0},A=new ResizeObserver(T);A.observe(t),window.addEventListener("resize",T),S();let z=new b(e);h=new L(e,{vertex:X,fragment:q,uniforms:{uTime:{value:0},uResolution:{value:[e.canvas.width,e.canvas.height,e.canvas.width/e.canvas.height]},uNoiseTexture:{value:g},uPupilSize:{value:p},uIrisWidth:{value:d},uGlowIntensity:{value:s},uIntensity:{value:l},uScale:{value:c},uNoiseScale:{value:n},uMouse:{value:[0,0]},uPupilFollow:{value:o},uFlameSpeed:{value:m},uEyeColor:{value:O(a)},uBgColor:{value:O(v)},uLightMode:{value:r}}});let W=new k(e,{geometry:z,program:h});t.appendChild(e.canvas);let F;function B(w){G&&(G=!1,S()),F=requestAnimationFrame(B),u.x+=(u.tx-u.x)*.05,u.y+=(u.ty-u.y)*.05,h.uniforms.uMouse.value=[u.x,u.y],h.uniforms.uTime.value=w*.001,f.render({scene:W})}return F=requestAnimationFrame(B),()=>{cancelAnimationFrame(F),window.removeEventListener("resize",T),A.disconnect(),t.removeEventListener("mousemove",y),t.removeEventListener("mouseleave",C),t.removeChild(e.canvas),e.getExtension("WEBGL_lose_context")?.loseContext()}},[a,l,p,d,s,c,n,o,m,v,r]),(0,_.jsx)("div",{ref:i,className:"evil-eye-container"})}export{D as default};
