import{a as Xe}from"../chunks/chunk-LFIZQRGP.js";import{c as ve,i as re,k as Ro}from"../chunks/chunk-UWQYACJN.js";re();re();var st=ve(Ro(),1),we=ve(Xe(),1),qe=50,Mt=20,pe=1.5,gt=16,Yt=12,Oe=.01,We={satin:{roughness:.42,metalness:0,coat:.35,coatRoughness:.22,scatter:1,frost:0},matte:{roughness:.92,metalness:0,coat:0,coatRoughness:.5,scatter:.5,frost:0},gloss:{roughness:.2,metalness:0,coat:1,coatRoughness:.08,scatter:1,frost:0},frosted:{roughness:.55,metalness:0,coat:.6,coatRoughness:.18,scatter:1.5,frost:1},metal:{roughness:.3,metalness:1,coat:0,coatRoughness:.2,scatter:0,frost:0}},So=`#version 300 es
precision highp float;
layout(location = 0) in vec2 aCorner;
layout(location = 1) in vec4 aSphere;
layout(location = 2) in vec4 aColor;
layout(location = 3) in vec4 aShade;
uniform mat4 uProj;
uniform float uCameraZ;
uniform float uPixel;
out vec3 vPoint;
flat out vec3 vCenter;
flat out float vRadius;
flat out vec4 vColor;
flat out vec4 vShade;
void main() {
  vec3 c = vec3(aSphere.xy, aSphere.z - uCameraZ);
  float r = aSphere.w;
  float d = length(c);
  vec3 toCamera = -c / d;
  vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), toCamera));
  vec3 up = cross(toCamera, right);
  float reach = r * d / sqrt(max(d * d - r * r, 1e-4)) + uPixel * d * 2.0;
  vec3 p = c + (right * aCorner.x + up * aCorner.y) * reach;
  vPoint = p;
  vCenter = c;
  vRadius = r;
  vColor = aColor;
  vShade = aShade;
  gl_Position = uProj * vec4(p, 1.0);
}`,Eo=`#version 300 es
precision highp float;
in vec3 vPoint;
flat in vec3 vCenter;
flat in float vRadius;
flat in vec4 vColor;
flat in vec4 vShade;
uniform mat4 uProj;
uniform vec3 uLightPos;
uniform vec3 uLight;
uniform float uExposure;
uniform float uShadow;
uniform vec4 uSurface;
uniform vec2 uExtra;
out vec4 outColor;

const float PI = 3.14159265;

float lobe(vec3 d, vec3 axis, float sharp) {
  return pow(max(dot(d, axis), 0.0), sharp) * (sharp + 1.0) * 0.16;
}

vec3 studio(vec3 d, float rough) {
  float r = clamp(rough, 0.0, 1.0);
  float sharp = mix(60.0, 1.2, sqrt(r));
  vec3 col = mix(vec3(0.085, 0.085, 0.09), vec3(0.38, 0.38, 0.39), smoothstep(-0.7, 0.9, d.y));
  col += vec3(1.0, 0.99, 0.97) * 2.6 * lobe(d, normalize(vec3(-0.42, 0.78, 0.47)), sharp);
  col += vec3(0.97, 0.98, 1.0) * 1.1 * lobe(d, normalize(vec3(0.78, 0.22, 0.58)), sharp * 0.7);
  col += vec3(1.0) * 1.3 * lobe(d, normalize(vec3(0.15, 0.55, -0.82)), sharp * 0.8);
  return col;
}

vec2 envBRDF(float NoV, float rough) {
  vec4 c0 = vec4(-1.0, -0.0275, -0.572, 0.022);
  vec4 c1 = vec4(1.0, 0.0425, 1.04, -0.04);
  vec4 r = rough * c0 + c1;
  float a = min(r.x * r.x, exp2(-9.28 * NoV)) * r.x + r.y;
  return vec2(-1.04, 1.04) * a + r.zw;
}

float ggx(float NoH, float a) {
  float a2 = a * a;
  float d = NoH * NoH * (a2 - 1.0) + 1.0;
  return a2 / (PI * d * d);
}

float smith(float NoV, float NoL, float a) {
  float k = a * 0.5;
  return 0.25 / max((NoV * (1.0 - k) + k) * (NoL * (1.0 - k) + k), 1e-4);
}

vec3 aces(vec3 x) {
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}

void main() {
  vec3 rd = normalize(vPoint);
  float b = dot(vCenter, rd);
  float h = length(vCenter - rd * b);
  float r = vRadius;
  float aa = max(fwidth(h), 1e-5);
  float cover = clamp((r - h) / aa + 0.5, 0.0, 1.0);
  if (cover <= 0.002) discard;
  float hc = min(h, r * 0.9995);
  float t = b - sqrt(r * r - hc * hc);
  vec3 pos = rd * t;
  vec3 n = normalize(pos - vCenter);
  vec4 clip = uProj * vec4(pos, 1.0);
  gl_FragDepth = clamp(clip.z / clip.w * 0.5 + 0.5, 0.0, 1.0);

  vec3 v = -rd;
  vec3 albedo = vColor.rgb;
  bool lamp = vColor.a > 0.5;
  vec3 dn = fwidth(n);
  float rough = sqrt(min(uSurface.x * uSurface.x + dot(dn, dn) * 0.6, 1.0));
  float metal = uSurface.y;
  float coat = uSurface.z;
  float coatRough = sqrt(min(uSurface.w * uSurface.w + dot(dn, dn) * 0.6, 1.0));
  float NoV = clamp(dot(n, v), 1e-4, 1.0);
  vec3 R = reflect(-v, n);

  float occlusion = vShade.w * smoothstep(-0.15, 0.9, dot(n, vShade.xyz));
  float ao = 1.0 - uShadow * occlusion;
  float specAo = 1.0 - uShadow * occlusion * 0.7;

  vec3 L = uLightPos - pos;
  float dist2 = dot(L, L);
  L *= inversesqrt(dist2);
  vec3 radiance = lamp ? vec3(0.0) : uLight / (dist2 + 1.0);
  float NoL = clamp(dot(n, L), 0.0, 1.0);
  vec3 H = normalize(L + v);
  float NoH = clamp(dot(n, H), 0.0, 1.0);
  float VoH = clamp(dot(v, H), 0.0, 1.0);

  vec3 F0 = mix(vec3(0.04), albedo, metal);
  vec2 ab = envBRDF(NoV, rough);
  vec3 Fr = max(vec3(1.0 - rough), F0) - F0;
  vec3 kS = F0 + Fr * pow(1.0 - NoV, 5.0);
  vec3 diffuseColor = albedo * (1.0 - metal);
  vec3 irradiance = studio(n, 1.0) * 1.15;
  vec3 envSpec = studio(R, rough) * (F0 * ab.x + ab.y);
  vec3 col = diffuseColor * irradiance * (1.0 - kS) * ao + envSpec * specAo;
  vec3 F = F0 + (1.0 - F0) * pow(1.0 - VoH, 5.0);
  float a = max(rough * rough, 0.06);
  vec3 spec = ggx(NoH, a) * smith(NoV, NoL, a) * F;
  float wrap = clamp((dot(n, L) + 0.3) / 1.3, 0.0, 1.0);
  col += (diffuseColor * (1.0 - F) / PI * wrap + spec * NoL) * radiance;
  vec3 sh = normalize(L + n * 0.1);
  float scatter = pow(clamp(dot(v, -sh), 0.0, 1.0), 2.0) * 10.0 + 0.04;
  col += scatter * albedo * radiance * 0.03 * uExtra.x;
  float alpha = 1.0;
  if (uExtra.y > 0.5) {
    float rim = pow(1.0 - NoV, 2.5);
    col += albedo * (studio(-R, 1.0) * 0.35 + 0.06) * (1.0 - rim);
    col += radiance * albedo * pow(max(dot(-v, L), 0.0), 3.0) * 0.08;
    alpha = mix(0.5, 0.96, rim);
  }
  if (coat > 0.0) {
    float Fc = 0.04 + 0.96 * pow(1.0 - NoV, 5.0);
    float ca = max(coatRough * coatRough, 0.03);
    vec3 coatEnv = studio(R, coatRough) * Fc;
    float coatSpec = ggx(NoH, ca) * smith(NoV, NoL, ca) * (0.04 + 0.96 * pow(1.0 - VoH, 5.0)) * NoL;
    col = col * (1.0 - Fc * coat) + (coatEnv * specAo + radiance * coatSpec) * coat;
    alpha = mix(alpha, 1.0, Fc * coat);
  }
  if (lamp) col += uLight * 0.0025 * (0.4 + 0.6 * albedo);
  col = aces(col * uExposure);
  col = pow(col, vec3(1.0 / 2.2));
  col += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
  float a2 = alpha * cover;
  outColor = vec4(col * a2, a2);
}`,W=(p,T,H)=>Math.min(H,Math.max(T,p)),je=(p,T,H)=>{let b=p.createShader(T);return b?(p.shaderSource(b,H),p.compileShader(b),p.getShaderParameter(b,p.COMPILE_STATUS)?b:(p.deleteShader(b),null)):null},Lo=p=>{let T=je(p,p.VERTEX_SHADER,So),H=je(p,p.FRAGMENT_SHADER,Eo),b=p.createProgram();if(!T||!H||!b)return null;if(p.attachShader(b,T),p.attachShader(b,H),p.linkProgram(b),p.deleteShader(T),p.deleteShader(H),!p.getProgramParameter(b,p.LINK_STATUS))return p.deleteProgram(b),null;let it={},ce=p.getProgramParameter(b,p.ACTIVE_UNIFORMS);for(let It=0;It<ce;It++){let Nt=p.getActiveUniform(b,It);Nt&&(it[Nt.name]=p.getUniformLocation(b,Nt.name))}return{program:b,uniforms:it}},Ze=p=>{let T;if(typeof p=="number")T=[(p>>16&255)/255,(p>>8&255)/255,(p&255)/255];else{let H=String(p||"#ffffff").replace("#","").trim();(H.length===3||H.length===4)&&(H=H.slice(0,3).split("").map(it=>it+it).join(""));let b=parseInt(H.slice(0,6),16);T=Number.isNaN(b)?[1,1,1]:[(b>>16&255)/255,(b>>8&255)/255,(b&255)/255]}return T.map(H=>Math.pow(H,2.2))},Po=({count:p=200,colors:T=["#ffffff"],material:H="satin",minSize:b=.5,maxSize:it=1,gravity:ce=.5,friction:It=.9975,wallBounce:Nt=.95,bounce:Ge=.85,depth:$e=2,drift:Ke=0,followCursor:Qe=!0,cursorSize:Je=1,grab:to=!0,clickEffect:eo="burst",lightColor:oo="#ffffff",lightIntensity:se=1,exposure:no=1,shadows:ao=.6,intro:ro=!0,dpr:co,className:so="",style:io})=>{let ye=(0,st.useRef)(null),Me=(0,st.useRef)(null),ie=(0,st.useRef)(null),ge=(0,st.useRef)(0),Ae={count:Math.round(W(p,1,4e3)),colors:Array.isArray(T)&&T.length?T:["#ffffff"],material:We[H]?H:"satin",minSize:Math.max(.05,Math.min(b,it)),maxSize:Math.max(.05,Math.max(b,it)),gravity:ce,friction:W(It,.5,1),wallBounce:W(Nt,0,1),bounce:W(Ge,0,1),depth:Math.max(0,$e),drift:Math.max(0,Ke),followCursor:Qe,cursorSize:Math.max(0,Je),grab:to,clickEffect:eo,lightColor:oo,lightIntensity:se>20?se/200:Math.max(0,se),exposure:Math.max(0,no),shadows:W(ao,0,1),intro:ro,dpr:co},lt=(0,st.useRef)(Ae);return lt.current=Ae,(0,st.useEffect)(()=>{window.clearTimeout(ge.current);let xt=ye.current,vt=Me.current,c=vt?.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!0,stencil:!1,powerPreference:"high-performance"});if(!xt||!vt||!c)return;let Ut=Lo(c);if(!Ut)return;let ot=Ut.uniforms,Dt=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches??!1,f={width:1,height:1,ratio:1,halfW:9,halfH:9,fit:1,tan:Math.tan(qe*Math.PI/360)},pt=new Float32Array(16),le=c.createVertexArray();c.bindVertexArray(le);let be=c.createBuffer();c.bindBuffer(c.ARRAY_BUFFER,be),c.bufferData(c.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),c.STATIC_DRAW),c.enableVertexAttribArray(0),c.vertexAttribPointer(0,2,c.FLOAT,!1,0,0);let Xt=c.createBuffer();c.bindBuffer(c.ARRAY_BUFFER,Xt);for(let t=0;t<3;t++)c.enableVertexAttribArray(1+t),c.vertexAttribPointer(1+t,4,c.FLOAT,!1,Yt*4,t*16),c.vertexAttribDivisor(1+t,1);c.bindVertexArray(null);let fe=0,z=0,L=new Float32Array(0),S=new Float32Array(0),E=new Float32Array(0),y=new Float32Array(0),M=new Float32Array(0),R=new Float32Array(0),V=new Float32Array(0),At=new Float32Array(0),Vt=new Float32Array(0),qt=new Float32Array(0),X=new Float32Array(0),ft=new Float32Array(0),Bt=new Uint16Array(0),nt=new Uint8Array(0),Ot=new Int32Array(0),he=new Int32Array(0),at=new Int32Array(1),g=new Float32Array(Yt),ht=new Int32Array(2),de=new Int32Array(2),Wt=[],ze="",Re="",lo=t=>{let o=(e,s=1)=>{let u=new Float32Array(t*s);return u.set(e.subarray(0,Math.min(e.length,u.length))),u},a=e=>{let s=new Uint8Array(t);return s.set(e.subarray(0,Math.min(e.length,s.length))),s};L=o(L),S=o(S),E=o(E),y=o(y),M=o(M),R=o(R),V=o(V),At=o(At),Vt=o(Vt),qt=o(qt),X=o(X,4),ft=o(ft,3);let n=new Uint16Array(t);n.set(Bt.subarray(0,Math.min(Bt.length,t))),Bt=n,nt=a(nt),Ot=new Int32Array(t),he=new Int32Array(t),at=new Int32Array(t+1),g=new Float32Array((t+1)*Yt),fe=t,c.bindBuffer(c.ARRAY_BUFFER,Xt),c.bufferData(c.ARRAY_BUFFER,g.byteLength,c.DYNAMIC_DRAW)},C={x:0,y:0,inside:!1,down:!1,downX:0,downY:0,downAt:0,moved:!1},d={x:0,y:0,z:0,r:0,tx:0,ty:0,vx:0,vy:0},N={x:0,y:5,z:6,flash:0},m={index:-1,ox:0,oy:0,tx:0,ty:0,vx:0,vy:0},jt=0,Ht=0,_t=0,Zt=0,Gt=!0,$t=0,fo=(t,o,a)=>{let n=V[t],e=Math.max(o.depth-n,0);if(nt[t]=1,a&&o.gravity>.05)L[t]=(Math.random()*2-1)*Math.max(f.halfW-n,.01),S[t]=f.halfH+n+Math.random()*f.halfH*2.2,E[t]=(Math.random()*2-1)*e,y[t]=(Math.random()-.5)*2,M[t]=-(4+Math.random()*5),R[t]=0,nt[t]=0;else if(a){let s=(Math.random()*2-1)*Math.max(f.halfW-n,.01),u=(Math.random()*2-1)*Math.max(f.halfH-n,.01),h=(Math.random()*2-1)*e;L[t]=(Math.random()*2-1)*.6,S[t]=(Math.random()*2-1)*.6,E[t]=(Math.random()*2-1)*Math.min(e,.3),y[t]=(s-L[t])*2.2,M[t]=(u-S[t])*2.2,R[t]=(h-E[t])*2.2,Ht=1}else L[t]=(Math.random()*2-1)*Math.max(f.halfW-n,.01),S[t]=(Math.random()*2-1)*Math.max(f.halfH-n,.01),E[t]=(Math.random()*2-1)*e,y[t]=0,M[t]=0,R[t]=0},ho=t=>{for(let o=0;o<z;o++)V[o]=(t.minSize+Vt[o]*(t.maxSize-t.minSize))*f.fit,At[o]=1/(V[o]*V[o]*V[o])},uo=t=>{Wt=t.colors.map(Ze),ze=t.colors.join("|")},Fe=(t,o)=>{let a=`${t.minSize}:${t.maxSize}:${f.fit}`;if(t.count!==z){t.count>fe&&lo(Math.max(t.count,Math.ceil(fe*1.5)));let n=z;z=t.count;for(let e=n;e<z;e++)Vt[e]=Math.random(),Bt[e]=e,qt[e]=Math.random()*Math.PI*2,V[e]=(t.minSize+Vt[e]*(t.maxSize-t.minSize))*f.fit,At[e]=1/(V[e]*V[e]*V[e]),fo(e,t,(o?t.intro:!0)&&!Dt);for(let e=0;e<=z;e++)at[e]=e}a!==Re&&(Re=a,ho(t)),t.colors.join("|")!==ze&&uo(t)},dt=0,j=0,bt=new Int32Array(0),zt=new Float32Array(0),Kt=new Float64Array(0),Qt=new Float32Array(0),F={scale:1,x0:0,y0:0,z0:0,nx:1,ny:1,nz:1},mo=(t,o)=>{F.scale=1/t,F.x0=-f.halfW-t,F.y0=-f.halfH-t,F.z0=-Math.max(o.depth,o.maxSize)-t,F.nx=Math.max(1,Math.ceil((f.halfW*2+t*2)*F.scale)+1),F.ny=Math.max(1,Math.ceil((f.halfH*2+t*2)*F.scale)+1),F.nz=Math.max(1,Math.ceil((Math.max(o.depth,o.maxSize)*2+t*2)*F.scale)+1);let a=F.nx*F.ny*F.nz;ht.length<a+1&&(ht=new Int32Array(a+1),de=new Int32Array(a+1)),ht.fill(0,0,a+1);for(let n=0;n<z;n++){let e=W(Math.floor((L[n]-F.x0)*F.scale),0,F.nx-1),s=W(Math.floor((S[n]-F.y0)*F.scale),0,F.ny-1),h=(W(Math.floor((E[n]-F.z0)*F.scale),0,F.nz-1)*F.ny+s)*F.nx+e;Ot[n]=h,ht[h+1]++}for(let n=1;n<=a;n++)ht[n]+=ht[n-1];de.set(ht.subarray(0,a+1));for(let n=0;n<z;n++)he[de[Ot[n]]++]=n},Rt=(t,o,a,n,e,s,u,h)=>{if(o>=u||j>=dt)return;let r=y[t]*a+M[t]*n+R[t]*e,l=j,w=Math.fround(o);bt[l*2]=t,bt[l*2+1]=-2,zt[l*3]=a,zt[l*3+1]=n,zt[l*3+2]=e,Kt[l]=w>0?-w/h:Math.fround(r<-1.5?-s*r:0),Qt[l]=0,j++},xo=(t,o,a,n)=>{let e=m.index,{nx:s,ny:u,nz:h}=F,r=L,l=S,w=E,P=y,k=M,U=R,v=V,i=X,A=Ot,I=ht,q=he,Y=bt,Z=zt,G=Kt,$=Qt,J=dt,K=t.bounce;j=0;for(let x=0;x<z;x++){let tt=A[x],_=tt%s,rt=Math.floor(tt/s)%u,ct=Math.floor(tt/(s*u)),Q=r[x],te=l[x],ee=w[x],xe=v[x],bo=_>0?_-1:_,zo=_<s-1?_+2:_+1;for(let O=ct>0?-1:0;O<=(ct<h-1?1:0);O++)for(let et=rt>0?-1:0;et<=(rt<u-1?1:0);et++){let Ft=((ct+O)*u+rt+et)*s,Tt=I[Ft+zo];for(let wt=I[Ft+bo];wt<Tt;wt++){let B=q[wt];if(B<=x)continue;let St=r[B]-Q,Et=l[B]-te,Lt=w[B]-ee,Pt=St*St+Et*Et+Lt*Lt,D=xe+v[B],kt=Math.max(D+n,a?D*1.4:0);if(Pt>=kt*kt||Pt<1e-12)continue;let Ct=Math.sqrt(Pt),oe=St/Ct,ne=Et/Ct,ae=Lt/Ct;if(a){let mt=W(1-(Ct-D)/(D*.4),0,1);i[x*4]+=oe*mt,i[x*4+1]+=ne*mt,i[x*4+2]+=ae*mt,i[x*4+3]+=mt,i[B*4]-=oe*mt,i[B*4+1]-=ne*mt,i[B*4+2]-=ae*mt,i[B*4+3]+=mt}if(Ct>=D+n||j>=J||x===e&&B===e)continue;let Ue=(P[B]-P[x])*oe+(k[B]-k[x])*ne+(U[B]-U[x])*ae,yt=j,De=Math.fround(Ct-D);Y[yt*2]=x,Y[yt*2+1]=B,Z[yt*3]=oe,Z[yt*3+1]=ne,Z[yt*3+2]=ae,G[yt]=De>0?-De/o:Math.fround(Ue<-1.5?-K*Ue:0),$[yt]=0,j++}}if(x!==e){let O=xe,et=Math.max(t.depth-O,0);Rt(x,Q+f.halfW-O,1,0,0,t.wallBounce,n,o),Rt(x,f.halfW-O-Q,-1,0,0,t.wallBounce,n,o),Rt(x,te+f.halfH-O,0,1,0,t.wallBounce,n,o),nt[x]&&Rt(x,f.halfH-O-te,0,-1,0,t.wallBounce,n,o),Rt(x,ee+et,0,0,1,t.wallBounce,n,o),Rt(x,et-ee,0,0,-1,t.wallBounce,n,o)}if(d.r>.01&&x!==e&&j<J){let O=Q-d.x,et=te-d.y,Ft=ee-d.z,Tt=xe+d.r,wt=O*O+et*et+Ft*Ft;if(wt<(Tt+n)*(Tt+n)&&wt>1e-12){let B=Math.sqrt(wt),St=O/B,Et=et/B,Lt=Ft/B,Pt=(P[x]-d.vx)*St+(k[x]-d.vy)*Et+U[x]*Lt,D=j,kt=Math.fround(B-Tt);Y[D*2]=x,Y[D*2+1]=-1,Z[D*3]=St,Z[D*3+1]=Et,Z[D*3+2]=Lt,G[D]=kt>0?-kt/o:Math.fround(Pt<-1.5?-K*Pt:0),$[D]=0,j++}}}},vo=()=>{let t=m.index,o=z>800?5:8,a=y,n=M,e=R,s=At,u=bt,h=zt,r=Kt,l=Qt,w=j,P=d.vx,k=d.vy;for(let U=0;U<o;U++)for(let v=0;v<w;v++){let i=u[v*2],A=u[v*2+1],I=h[v*3],q=h[v*3+1],Y=h[v*3+2],Z=r[v],G=l[v];if(A<0){let rt=A===-1?(a[i]-P)*I+(n[i]-k)*q+e[i]*Y:a[i]*I+n[i]*q+e[i]*Y,ct=Math.max(G+Z-rt,0),Q=ct-G;l[v]=ct,a[i]+=Q*I,n[i]+=Q*q,e[i]+=Q*Y;continue}let $=i===t?0:s[i],J=A===t?0:s[A],K=$+J;if(K<=0)continue;let x=(a[A]-a[i])*I+(n[A]-n[i])*q+(e[A]-e[i])*Y,tt=Math.max(G+(Z-x)/K,0),_=tt-G;l[v]=tt,a[i]-=_*$*I,n[i]-=_*$*q,e[i]-=_*$*Y,a[A]+=_*J*I,n[A]+=_*J*q,e[A]+=_*J*Y}},po=()=>{let t=m.index,o=L,a=S,n=E,e=V,s=At,u=bt,h=j,r=d.x,l=d.y,w=d.z,P=d.r;for(let k=0;k<2;k++)for(let U=0;U<h;U++){let v=u[U*2],i=u[U*2+1];if(i===-2)continue;if(i<0){let x=o[v]-r,tt=a[v]-l,_=n[v]-w,rt=Math.sqrt(x*x+tt*tt+_*_),ct=e[v]+P-rt-Oe;if(ct<=0||rt<1e-6)continue;let Q=ct*.5/rt;o[v]+=x*Q,a[v]+=tt*Q,n[v]+=_*Q;continue}let A=o[i]-o[v],I=a[i]-a[v],q=n[i]-n[v],Y=Math.sqrt(A*A+I*I+q*q),Z=e[v]+e[i]-Y-Oe;if(Z<=0||Y<1e-6)continue;let G=v===t?0:s[v],$=i===t?0:s[i],J=G+$;if(J<=0)continue;let K=Z*.3/(Y*J);o[v]-=A*K*G,a[v]-=I*K*G,n[v]-=q*K*G,o[i]+=A*K*$,a[i]+=I*K*$,n[i]+=q*K*$}},wo=t=>{let o=f.halfW,a=f.halfH,n=t.wallBounce;for(let e=0;e<z;e++){let s=V[e];L[e]<-o+s?(L[e]=-o+s,y[e]<0&&(y[e]=y[e]<-1.5?-y[e]*n:0)):L[e]>o-s&&(L[e]=o-s,y[e]>0&&(y[e]=y[e]>1.5?-y[e]*n:0)),S[e]<-a+s?(S[e]=-a+s,M[e]<0&&(M[e]=M[e]<-1.5?-M[e]*n:0),y[e]*=.995,R[e]*=.995):nt[e]&&S[e]>a-s&&(S[e]=a-s,M[e]>0&&(M[e]=M[e]>1.5?-M[e]*n:0)),!nt[e]&&S[e]<a-s&&(nt[e]=1);let u=Math.max(t.depth-s,0);E[e]<-u?(E[e]=-u,R[e]<0&&(R[e]=R[e]<-1.5?-R[e]*n:0)):E[e]>u&&(E[e]=u,R[e]>0&&(R[e]=R[e]>1.5?-R[e]*n:0))}},yo=(t,o,a)=>{let n=t.gravity*45,e=Math.pow(t.friction,o*60)*(Ht>0?Math.exp(-2.2*o):1),s=Dt?0:t.drift*2.2,u=t.maxSize*f.fit,h=u*.3;dt<z*12&&(dt=z*12,bt=new Int32Array(dt*2),zt=new Float32Array(dt*3),Kt=new Float64Array(dt),Qt=new Float32Array(dt));for(let r=0;r<z;r++){if(r===m.index){let w=1-Math.exp(-o/.02);y[r]=(m.tx-L[r])*w/o,M[r]=(m.ty-S[r])*w/o,R[r]=0;continue}if(M[r]-=n*o,s){let w=qt[r];y[r]+=Math.sin(jt*.63+w)*s*o,M[r]+=Math.cos(jt*.47+w*1.7)*s*o,R[r]+=Math.sin(jt*.41+w*2.3)*s*o*.5}y[r]*=e,M[r]*=e,R[r]*=e;let l=y[r]*y[r]+M[r]*M[r]+R[r]*R[r];if(l>gt*gt){let w=gt/Math.sqrt(l);y[r]*=w,M[r]*=w,R[r]*=w}}mo(u*(a?2.8:2.3),t),a&&X.fill(0,0,z*4),xo(t,o,a,h),vo();for(let r=0;r<z;r++)L[r]+=y[r]*o,S[r]+=M[r]*o,E[r]+=R[r]*o;if(po(),wo(t),a)for(let r=0;r<z;r++){let l=S[r]-V[r]+f.halfH,w=V[r]*.5;if(l>=w)continue;let P=1-Math.max(l,0)/w;X[r*4+1]-=P,X[r*4+3]+=P}if(m.index>=0){let r=m.index;m.vx+=(y[r]-m.vx)*(1-Math.exp(-o/.05)),m.vy+=(M[r]-m.vy)*(1-Math.exp(-o/.05))}},Se=(t,o)=>{let a=xt.getBoundingClientRect(),n=(t-a.left)/Math.max(a.width,1)*2-1,e=1-(o-a.top)/Math.max(a.height,1)*2;return[n*f.tan*(f.width/f.height),e*f.tan,-1]},Jt=(t,o)=>{let a=(o-Mt)/t[2];return[t[0]*a,t[1]*a]},Mo=t=>{let o=Math.hypot(t[0],t[1],t[2]),a=t[0]/o,n=t[1]/o,e=t[2]/o,s=-1,u=1/0;for(let h=0;h<z;h++){let r=-L[h],l=-S[h],w=Mt-E[h],P=r*a+l*n+w*e,k=V[h]*1.15,U=r*r+l*l+w*w-k*k,v=P*P-U;if(v<0)continue;let i=-P-Math.sqrt(v);i>0&&i<u&&(u=i,s=h)}return s},go=(t,o)=>{let a=lt.current,n=f.halfH*.7;for(let e=0;e<z;e++){let s=L[e]-t,u=S[e]-o,h=E[e],r=Math.hypot(s,u,h);if(r>=n||r<1e-4)continue;let l=Math.pow(1-r/n,2)*26*(1+.6/(V[e]+.4));y[e]+=s/r*l,M[e]+=u/r*l+l*.25,R[e]+=h/r*l*.5}N.x=t,N.y=o,N.z=Math.max(a.depth,1)+1.5,N.flash=1},Ee=lt.current.dpr,ue=()=>{let t=lt.current;Ee=t.dpr,f.width=Math.max(1,xt.clientWidth),f.height=Math.max(1,xt.clientHeight),f.ratio=Math.min(t.dpr||window.devicePixelRatio||1,2),vt.width=Math.max(1,Math.round(f.width*f.ratio)),vt.height=Math.max(1,Math.round(f.height*f.ratio));let o=f.width/f.height,a=Math.tan(qe*Math.PI/360);f.tan=o>pe?a*pe/o:a,f.halfH=f.tan*Mt,f.halfW=f.halfH*o,f.fit=W(Math.sqrt(f.halfW*f.halfH/(a*a*Mt*Mt*pe)),.4,1);let n=1/f.tan,e=1,s=80;pt.fill(0),pt[0]=n/o,pt[5]=n,pt[10]=(s+e)/(e-s),pt[11]=-1,pt[14]=2*s*e/(e-s),z||Fe(t,!0),Le(),ut()},Le=()=>{let t=lt.current,o=We[t.material],a=0,n=z+1;for(let u=1;u<n;u++){let h=at[u],r=h===z?d.z:E[h],l=u-1;for(;l>=0&&(at[l]===z?d.z:E[at[l]])>r;)at[l+1]=at[l],l--;at[l+1]=h}for(let u=0;u<n;u++){let h=at[u],r=a*Yt;if(h===z){if(d.r<.01||!t.followCursor)continue;let l=Wt[0]||[1,1,1];g[r]=d.x,g[r+1]=d.y,g[r+2]=d.z,g[r+3]=d.r,g[r+4]=l[0],g[r+5]=l[1],g[r+6]=l[2],g[r+7]=1,g[r+8]=0,g[r+9]=0,g[r+10]=0,g[r+11]=0}else{let l=Wt[Bt[h]%Wt.length];g[r]=L[h],g[r+1]=S[h],g[r+2]=E[h],g[r+3]=V[h],g[r+4]=l[0],g[r+5]=l[1],g[r+6]=l[2],g[r+7]=0;let w=X[h*4+3],P=Math.hypot(X[h*4],X[h*4+1],X[h*4+2])||1;g[r+8]=X[h*4]/P,g[r+9]=X[h*4+1]/P,g[r+10]=X[h*4+2]/P,g[r+11]=Math.min(w*.55,1)}a++}if(c.viewport(0,0,vt.width,vt.height),c.clearColor(0,0,0,0),c.clearDepth(1),c.clear(c.COLOR_BUFFER_BIT|c.DEPTH_BUFFER_BIT),!a)return;c.enable(c.DEPTH_TEST),c.depthFunc(c.LEQUAL),c.enable(c.BLEND),c.blendFunc(c.ONE,c.ONE_MINUS_SRC_ALPHA),c.useProgram(Ut.program),c.uniformMatrix4fv(ot.uProj,!1,pt),c.uniform1f(ot.uCameraZ,Mt),c.uniform1f(ot.uPixel,2*f.tan/vt.height);let e=Ze(t.lightColor),s=t.lightIntensity*60*(1+N.flash*3);c.uniform3f(ot.uLight,e[0]*s,e[1]*s,e[2]*s),c.uniform3f(ot.uLightPos,N.x,N.y,N.z-Mt),c.uniform1f(ot.uExposure,t.exposure),c.uniform1f(ot.uShadow,t.shadows),c.uniform4f(ot.uSurface,o.roughness,o.metalness,o.coat,o.coatRoughness),c.uniform2f(ot.uExtra,o.scatter,o.frost),c.bindBuffer(c.ARRAY_BUFFER,Xt),c.bufferSubData(c.ARRAY_BUFFER,0,g,0,a*Yt),c.bindVertexArray(le),c.drawArraysInstanced(c.TRIANGLE_STRIP,0,4,a),c.bindVertexArray(null)},Pe=t=>{if(_t=0,!Gt||document.hidden)return;let o=lt.current;o.dpr!==Ee&&ue();let a=Zt?W((t-Zt)/1e3,0,1/20):1/60;Zt=t,jt+=a,Ht=Math.max(0,Ht-a),Fe(o,!1);let n=o.followCursor&&C.inside&&m.index<0?o.cursorSize*f.fit:0;d.r+=(n-d.r)*(1-Math.exp(-a/.12));let e=1-Math.exp(-a/.06),s=d.x,u=d.y;d.x+=(d.tx-d.x)*e,d.y+=(d.ty-d.y)*e,d.vx=W((d.x-s)/Math.max(a,.001),-gt,gt),d.vy=W((d.y-u)/Math.max(a,.001),-gt,gt);let h=0,r=f.halfH*.75,l=o.depth+4,w=C.inside?[d.x,d.y,o.followCursor?d.z:1.5]:N.flash>.05?[N.x,N.y,N.z]:[h,r,l],P=1-Math.exp(-a/.08);if(N.x+=(w[0]-N.x)*P,N.y+=(w[1]-N.y)*P,N.z+=(w[2]-N.z)*P,N.flash*=Math.exp(-a/.3),a>1e-4){let i=Math.min(6,Math.max(1,Math.ceil(a/.005555555555555556))),A=a/i;for(let I=0;I<i;I++)yo(o,A,I===i-1)}Le();let k=0;for(let i=0;i<z;i++){let A=i*3,I=Math.abs(L[i]-ft[A])+Math.abs(S[i]-ft[A+1])+Math.abs(E[i]-ft[A+2]);I>k&&(k=I),ft[A]=L[i],ft[A+1]=S[i],ft[A+2]=E[i]}$t=k/Math.max(a,.001)>.6||C.inside||m.index>=0||N.flash>.01||Ht>0||d.r>.01||o.drift>0&&!Dt?0:$t+a,$t<.8&&(_t=requestAnimationFrame(Pe))};function ut(){$t=0,!_t&&Gt&&!document.hidden&&(Zt=0,_t=requestAnimationFrame(Pe))}let me=t=>{let o=xt.getBoundingClientRect(),a=t.clientX-o.left,n=t.clientY-o.top;return a>=0&&n>=0&&a<=o.width&&n<=o.height},Ce=t=>{let o=Se(t.clientX,t.clientY),[a,n]=Jt(o,d.z);if(d.tx=a,d.ty=n,m.index>=0){let[e,s]=Jt(o,E[m.index]);m.tx=e-m.ox,m.ty=s-m.oy}return o},Ie=t=>{let o=C.inside;C.inside=me(t)||m.index>=0,C.inside&&(Ce(t),o||(d.x=d.tx,d.y=d.ty),C.down&&Math.hypot(t.clientX-C.downX,t.clientY-C.downY)>6&&(C.moved=!0)),(C.inside||o)&&ut()},Ao=t=>t instanceof Element&&t.closest('a, button, input, textarea, select, label, [role="button"]'),Ne=t=>{if(t.button!==0||!me(t)||Ao(t.target))return;let o=lt.current;C.down=!0,C.moved=!1,C.downX=t.clientX,C.downY=t.clientY,C.downAt=performance.now();let a=Ce(t);if(o.grab){let n=Mo(a);if(n>=0){let[e,s]=Jt(a,E[n]);m.index=n,m.ox=e-L[n],m.oy=s-S[n],m.tx=L[n],m.ty=S[n],m.vx=0,m.vy=0,t.pointerType==="mouse"&&t.preventDefault()}}ut()},Ve=t=>{let o=lt.current;if(m.index>=0){let a=m.index,n=Math.hypot(m.vx,m.vy),e=n>22?22/n:1;y[a]=m.vx*e,M[a]=m.vy*e,m.index=-1,nt[a]=1}else if(t&&C.down&&!C.moved&&performance.now()-C.downAt<400&&o.clickEffect==="burst"&&!Dt&&me(t)){let[a,n]=Jt(Se(t.clientX,t.clientY),0);go(a,n)}C.down=!1,ut()},Be=t=>Ve(t),He=()=>Ve(null),_e=()=>{C.inside=m.index>=0,ut()},Te=()=>ut(),ke=new ResizeObserver(ue);ke.observe(xt);let Ye=new IntersectionObserver(t=>{Gt=t.some(o=>o.isIntersecting),Gt&&ut()});return Ye.observe(xt),window.addEventListener("pointermove",Ie,{passive:!0}),window.addEventListener("pointerdown",Ne),window.addEventListener("pointerup",Be,{passive:!0}),window.addEventListener("pointercancel",He,{passive:!0}),document.documentElement.addEventListener("pointerleave",_e),document.addEventListener("visibilitychange",Te),ue(),ie.current=ut,()=>{cancelAnimationFrame(_t),ie.current=null,ke.disconnect(),Ye.disconnect(),window.removeEventListener("pointermove",Ie),window.removeEventListener("pointerdown",Ne),window.removeEventListener("pointerup",Be),window.removeEventListener("pointercancel",He),document.documentElement.removeEventListener("pointerleave",_e),document.removeEventListener("visibilitychange",Te),c.deleteBuffer(be),c.deleteBuffer(Xt),c.deleteVertexArray(le),c.deleteProgram(Ut.program),ge.current=window.setTimeout(()=>c.getExtension("WEBGL_lose_context")?.loseContext(),0)}},[]),(0,st.useEffect)(()=>{ie.current?.()}),(0,we.jsx)("div",{ref:ye,className:so,style:{position:"relative",width:"100%",height:"100%",overflow:"hidden",...io},children:(0,we.jsx)("canvas",{ref:Me,style:{display:"block",width:"100%",height:"100%"},"aria-hidden":"true"})})},Co=Po;export{Co as default};
