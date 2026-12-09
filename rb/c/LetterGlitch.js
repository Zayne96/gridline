import{a as ot}from"../chunks/chunk-LFIZQRGP.js";import{c as Se,i as ge,k as kt}from"../chunks/chunk-UWQYACJN.js";ge();ge();var k=Se(kt(),1);var Pe=Se(ot(),1),rt="ABCDEFGHIJKLMNOPQRSTUVWXYZ!@#$&*()-_+=/[]{};:<>.,0123456789",at="ui-monospace, 'SF Mono', 'JetBrains Mono', Menlo, Consolas, 'Liberation Mono', monospace",Ut=["#ffffff","#61dca3"],Xt=["#18181b","#0f9f6e"],_e=8,Bt=1.4,Ot=.2,Gt=.1,Wt=48,Ht=`#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`,Nt=`#version 300 es
precision highp float;
precision highp int;
uniform sampler2D uAtlas;
uniform sampler2D uState;
uniform ivec2 uCell;
uniform ivec2 uGrid;
uniform int uAtlasColumns;
uniform vec2 uResolution;
uniform vec2 uOrigin;
uniform vec3 uBase;
uniform float uBaseOpacity;
uniform vec3 uColors[8];
uniform float uEdge;
uniform float uCenter;
uniform vec2 uPointer;
uniform float uRadius;
uniform float uPresence;
uniform float uReveal;
uniform float uTime;
uniform float uFlow;
uniform float uFlowScale;
uniform vec4 uBackground;
out vec4 outColor;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 w = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, w.x), mix(c, d, w.x), w.y);
}

float smoother(float x) {
  x = clamp(x, 0.0, 1.0);
  return x * x * x * (x * (x * 6.0 - 15.0) + 10.0);
}

void main() {
  vec2 frag = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y) - uOrigin;
  ivec2 q = ivec2(floor(frag));
  ivec2 cell = q / uCell;
  vec4 color = vec4(0.0);
  if (all(greaterThanEqual(q, ivec2(0))) && all(lessThan(cell, uGrid))) {
    vec4 state = texelFetch(uState, cell, 0);
    int glyph = int(state.r * 255.0 + 0.5);
    ivec2 texel = ivec2(glyph % uAtlasColumns, glyph / uAtlasColumns) * uCell + (q - cell * uCell);
    float coverage = texelFetch(uAtlas, texel, 0).a;
    if (coverage > 0.0) {
      vec2 center = vec2(cell * uCell) + vec2(uCell) * 0.5 + uOrigin;
      float mask = 1.0;
      if (uEdge > 0.0) {
        vec2 edge = min(center, uResolution - center) / uEdge;
        mask = smoother(edge.x) * smoother(edge.y);
      }
      if (uCenter > 0.0) {
        vec2 room = max(abs(center - uResolution * 0.5) - uResolution * vec2(0.3, 0.24), 0.0);
        float soft = min(uResolution.x, uResolution.y) * 0.24;
        mask *= 1.0 - uCenter * (1.0 - smoother(length(room) / soft));
      }
      float seed = hash(vec2(cell) + 17.0);
      float rest = state.g * uBaseOpacity * (0.8 + 0.2 * sin(uTime * (0.5 + 1.2 * seed) + seed * 40.0));
      if (uFlow > 0.0) {
        vec2 p = center / uFlowScale;
        float n = 0.65 * noise(p + vec2(uTime * 0.05, uTime * 0.03)) + 0.35 * noise(p * 2.03 - vec2(uTime * 0.04, -uTime * 0.06));
        rest *= mix(1.0, 0.1 + 1.7 * smoothstep(0.25, 0.8, n), uFlow);
      }
      if (uPresence > 0.0) {
        float d = length(center - uPointer) / uRadius;
        float f = clamp(1.0 - d * d, 0.0, 1.0);
        rest = mix(rest, max(rest, uReveal * step(0.004, state.g)), f * f * uPresence);
      }
      float heat = state.b;
      rest = min(rest, 1.0) * (1.0 - heat);
      vec3 tint = uColors[int(state.a * 255.0 + 0.5)];
      float weight = coverage * mask;
      color = vec4((uBase * rest + tint * heat) * weight, (rest + heat) * weight);
    }
  }
  outColor = color + uBackground * (1.0 - color.a);
}`,S=(f,E,_)=>Math.min(_,Math.max(E,f)),qt=f=>{let E=S(f,0,1);return E*E*E*(E*(E*6-15)+10)},st=(f,E,_)=>{let M=f.createShader(E);return M?(f.shaderSource(M,_),f.compileShader(M),f.getShaderParameter(M,f.COMPILE_STATUS)?M:(f.deleteShader(M),null)):null},zt=f=>{let E=st(f,f.VERTEX_SHADER,Ht),_=st(f,f.FRAGMENT_SHADER,Nt),M=f.createProgram();if(!E||!_||!M)return null;if(f.attachShader(M,E),f.attachShader(M,_),f.linkProgram(M),f.deleteShader(E),f.deleteShader(_),!f.getProgramParameter(M,f.LINK_STATUS))return f.deleteProgram(M),null;let ne={},pe=f.getProgramParameter(M,f.ACTIVE_UNIFORMS);for(let J=0;J<pe;J++){let oe=f.getActiveUniform(M,J);if(!oe)continue;let re=oe.name.replace(/\[0\]$/,"");ne[re]=f.getUniformLocation(M,re)}return{program:M,uniforms:ne}},Yt=({glitchColors:f,baseColor:E,characters:_=rt,fontFamily:M=at,fontSize:ne=14,spacing:pe=.6,density:J=.9,baseOpacity:oe=.16,glitchAmount:re=.5,speed:it=1,smooth:ct=!0,interactive:lt=!0,cursorRadius:ut=140,clickEffect:ft="tear",flow:ht=.5,edgeFade:dt=0,centerFade:mt=0,intro:gt=!0,lightMode:Le=!1,backgroundColor:pt,dpr:Mt,className:De="",style:xt,...vt})=>{let ke=(0,k.useRef)(null),Ie=(0,k.useRef)(null),Me=(0,k.useRef)(null),Ue={colors:((Array.isArray(f)&&f.length?f:null)||(Le?Xt:Ut)).slice(0,_e),baseColor:E||(Le?"#18181b":"#ffffff"),characters:_||rt,fontFamily:M||at,fontSize:S(ne,6,96),spacing:S(pe,0,2),density:S(J,0,1),baseOpacity:S(oe,0,1),glitchAmount:S(re,0,1),speed:Math.max(0,it),smooth:ct,interactive:lt,cursorRadius:Math.max(0,ut),clickEffect:ft,flow:S(ht,0,1),edgeFade:S(dt,0,.5),centerFade:S(mt,0,1),intro:gt,backgroundColor:pt,dpr:Mt},T=(0,k.useRef)(Ue);return T.current=Ue,(0,k.useEffect)(()=>{let O=ke.current,y=Ie.current,o=y?.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1});if(!O||!y||!o)return;let ae=zt(o);if(!ae)return;let m=ae.uniforms,Xe=o.createVertexArray(),Be=()=>{let t=o.createTexture();return o.bindTexture(o.TEXTURE_2D,t),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MIN_FILTER,o.NEAREST),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MAG_FILTER,o.NEAREST),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_S,o.CLAMP_TO_EDGE),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_T,o.CLAMP_TO_EDGE),t},xe=Be(),ve=Be(),wt=o.getParameter(o.MAX_TEXTURE_SIZE),se=document.createElement("canvas"),P=se.getContext("2d"),G=document.createElement("canvas").getContext("2d",{willReadFrequently:!0});if(!P)return;let Oe=new Map,we=t=>{let n=String(t),e=Oe.get(n);if(e)return e;let a=[1,1,1];if(G){G.clearRect(0,0,1,1),G.fillStyle="#ffffff",G.fillStyle=n,G.fillRect(0,0,1,1);let[c,s,l]=G.getImageData(0,0,1,1).data;a=[c/255,s/255,l/255]}return Oe.set(n,a),a},I=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches??!1,x={width:1,height:1,ratio:1},r={cols:0,rows:0,cellW:0,cellH:0,originX:0,originY:0,atlasColumns:1},i={x:0,y:0,sx:0,sy:0,inside:!1,presence:0,stir:0,fresh:!0},U=[],ie=new Float32Array(_e*3),Ge=new Set,Z=[0],ce="",We="",le=1,R=0,w=new Uint8Array(0),W=new Float32Array(0),H=new Float32Array(0),D=new Float32Array(0),j=new Float32Array(0),Q=new Float32Array(0),N=new Float32Array(0),ue=new Float32Array(0),ye=new Float32Array(0),q=new Float32Array(0),X=new Int32Array(0),z=new Int32Array(0),Y=0,fe=T.current.intro&&!I,He=0,Ne=0,Ee=-1,Te=0,Ae=0,Re=0,F=!0,ee=0,V=0,he=!0,qe=!0,te=()=>Z[Math.random()*Z.length|0],B=()=>Math.random()*le|0,be=(t,n=1)=>ue[t]<T.current.density?Math.round(ye[t]*255*n):0,de=(t,n)=>{let e=Math.floor((t-r.originX)/r.cellW),a=Math.floor((n-r.originY)/r.cellH);return e<0||a<0||e>=r.cols||a>=r.rows?-1:a*r.cols+e},$=(t,n,e,a,c,s=0)=>{if(X[t]<0){X[t]=Y,z[Y++]=t,W[t]=0,D[t]=e,H[t]=n,j[t]=a,Q[t]=0,N[t]=s,w[t*4+3]=c;return}W[t]<.15&&(w[t*4+3]=c),H[t]=D[t]>0?Math.max(H[t],n):n,D[t]=Math.max(D[t],e),j[t]=Math.max(j[t],a),N[t]=Math.min(N[t],s)},yt=t=>{let n=z[t],e=z[--Y];z[t]=e,X[e]=t,X[n]=-1,W[n]=0,w[n*4+2]=0},Et=()=>{let t=T.current,n=t.fontSize*x.ratio,e=`${n}px ${t.fontFamily}`,a=Array.from(t.characters),c=Array.from(new Set(a)).slice(0,256);P.font=e;let s=1;c.forEach(v=>{s=Math.max(s,P.measureText(v).width)});let l=P.measureText("M"),g=Math.max(2,Math.ceil(s+n*t.spacing)),A=Math.max(2,Math.ceil(n*(.95+t.spacing))),u=Math.max(1,Math.min(c.length,Math.floor(wt/g)));se.width=u*g,se.height=Math.ceil(c.length/u)*A,P.font=e,P.textAlign="center",P.textBaseline="alphabetic",P.fillStyle="#ffffff";let d=A/2+(l.actualBoundingBoxAscent-l.actualBoundingBoxDescent)/2;c.forEach((v,K)=>{P.fillText(v,K%u*g+g/2,Math.floor(K/u)*A+d)}),o.bindTexture(o.TEXTURE_2D,xe),o.texImage2D(o.TEXTURE_2D,0,o.RGBA,o.RGBA,o.UNSIGNED_BYTE,se);let h=new Map(c.map((v,K)=>[v,K])),p=a.map(v=>h.get(v)).filter(v=>v!==void 0),b=p.length!==Z.length||p.some((v,K)=>v!==Z[K]);Z=p.length?p:[0];let C=g!==r.cellW||A!==r.cellH;return r.cellW=g,r.cellH=A,r.atlasColumns=u,!Ge.has(e)&&document.fonts?.load&&(Ge.add(e),document.fonts.load(e,t.characters).then(()=>{qe&&(ce="",L())}).catch(()=>{})),{resized:C,charsChanged:b}},Tt=(t,n,e,a)=>{let c=(t+.5)/e-.5,s=(n+.5)/a-.5,l=Math.min(1,Math.hypot(c,s*.8)*1.6);return Bt*(.3*l+.7*Math.random()**1.3)},ze=()=>{let t=Math.ceil(y.width/r.cellW)+1,n=Math.ceil(y.height/r.cellH)+1;if(r.originX=Math.floor((y.width-t*r.cellW)/2),r.originY=Math.floor((y.height-n*r.cellH)/2),t===r.cols&&n===r.rows)return;let e=t*n,a=new Uint8Array(e*4),c=new Float32Array(e),s=new Float32Array(e),l=new Float32Array(e),g=Math.floor((r.cols-t)/2),A=Math.floor((r.rows-n)/2);for(let u=0;u<n;u++)for(let d=0;d<t;d++){let h=u*t+d,p=d+g,b=u+A;if(p>=0&&b>=0&&p<r.cols&&b<r.rows){let C=b*r.cols+p;a[h*4]=w[C*4],a[h*4+1]=w[C*4+1],c[h]=ue[C],s[h]=ye[C],l[h]=q[C]}else a[h*4]=te(),c[h]=Math.random(),s[h]=.55+.45*Math.random(),l[h]=fe?Tt(d,u,t,n):-1}r.cols=t,r.rows=n,R=e,w=a,ue=c,ye=s,q=l,W=new Float32Array(e),H=new Float32Array(e),D=new Float32Array(e),j=new Float32Array(e),Q=new Float32Array(e),N=new Float32Array(e),X=new Int32Array(e).fill(-1),z=new Int32Array(e),Y=0,U.length=0;for(let u=0;u<e;u++)w[u*4+1]=q[u]>=0?0:be(u);Ee=T.current.density,o.bindTexture(o.TEXTURE_2D,ve),o.texImage2D(o.TEXTURE_2D,0,o.RGBA8,t,n,0,o.RGBA,o.UNSIGNED_BYTE,w),F=!1},Ye=()=>{let t=T.current,n=`${t.fontSize*x.ratio}|${t.fontFamily}|${t.spacing}|${t.characters}`;if(n===ce)return;ce=n;let{resized:e,charsChanged:a}=Et();if((e||!r.cols)&&ze(),a){for(let c=0;c<R;c++)w[c*4]=te();F=!0}},At=()=>{let t=T.current,n=t.colors.join(",");if(n!==We){We=n,le=Math.max(1,t.colors.length);for(let e=0;e<_e;e++){let a=we(t.colors[Math.min(e,le-1)]??"#ffffff");ie[e*3]=a[0],ie[e*3+1]=a[1],ie[e*3+2]=a[2]}for(let e=0;e<R;e++)w[e*4+3]>=le&&(w[e*4+3]=B());F=!0}},Ce=t=>{U.length<Wt&&U.push({carry:0,after:0,wiggle:0,branch:0,...t})},Rt=(t,n)=>{let e=de(t,n);if(e<0)return;let a=Math.floor(e/r.cols),c=r.cols*r.cellW;for(let s=-2;s<=2;s++){let l=a+s;if(l<0||l>=r.rows)continue;let g=1-Math.abs(s)/3;if(s!==0&&Math.random()>.3+.6*g)continue;let A=B(),u=r.originY+(l+.5)*r.cellH,d=(Math.random()-.5)*6*r.cellW*(1-g);[0,Math.PI].forEach(h=>{let p=c*(.12+.5*g*(.4+.6*Math.random()));Ce({x:t+d,y:u,angle:h,life:p,span:p,speed:(2200+Math.random()*1200)*x.ratio,after:Math.abs(s)*.035+Math.random()*.03,color:A})})}},bt=(t,n)=>{let e=Math.min(x.width,x.height)*x.ratio,a=5+(Math.random()*3|0),c=Math.random()*Math.PI*2;for(let s=0;s<a;s++){let l=e*(.25+Math.random()*.3);Ce({x:t,y:n,angle:c+s/a*Math.PI*2+(Math.random()-.5)*.4,life:l,span:l,speed:(700+Math.random()*400)*x.ratio,wiggle:.2,branch:.03,color:B()})}},Ct=(t,n)=>{let e=de(t,n);e<0||($(e,1,.08,.8,B()),T.current.clickEffect==="burst"?bt(t,n):Rt(t,n))},Ft=t=>{for(let n=U.length-1;n>=0;n--){let e=U[n];if(e.after>0){e.after-=t;continue}let a=Math.max(1,Math.abs(Math.cos(e.angle))*r.cellW+Math.abs(Math.sin(e.angle))*r.cellH*.6);for(e.carry+=e.speed*t;e.carry>=a&&e.life>0;){e.carry-=a,e.life-=a,e.angle+=(Math.random()-.5)*e.wiggle,e.x+=Math.cos(e.angle)*a,e.y+=Math.sin(e.angle)*a;let c=de(e.x,e.y);if(c<0){e.life=0;break}let s=e.life/e.span;if($(c,.5+.5*s,.03+Math.random()*.05,.5+.5*s,e.color),e.branch&&Math.random()<e.branch){let l=Math.random()<.5?-1:1,g=e.life*(.45+Math.random()*.3);Ce({x:e.x,y:e.y,angle:e.angle+l*(.5+Math.random()*.5),life:g,span:e.span,speed:e.speed,wiggle:e.wiggle,color:e.color})}}e.life<=0&&U.splice(n,1)}},St=t=>{let n=T.current;if(I||n.speed<=0||!R)return;Te+=R*Ot*n.speed*t;let e=Math.min(R,Te|0);for(Te-=e;e-- >0;){let s=Math.random()*R|0;X[s]<0&&(w[s*4]=te(),F=!0)}let a=Math.max(n.speed,.2);Ae+=R*n.glitchAmount**1.6*Gt*n.speed*t;let c=Math.min(R,Ae|0);for(Ae-=c;c-- >0;){let s=Math.random()*R|0,l=B(),g=.45+.55*Math.random(),A=(.04+Math.random()*.26)/a,u=(.45+Math.random()*.6)/a,d=Math.random();if(d<.24){let h=s%r.cols,p=d<.015,b=Math.min(r.cols-h,p?10+(Math.random()*24|0):2+(Math.random()*7|0)),C=(p?.012:.028)/a;for(let v=0;v<b;v++)$(s+v,g,A,u,l,v*C)}else $(s,g,A,u,l)}},_t=t=>{let n=T.current;if(i.presence<.02||I||!R)return;let e=n.cursorRadius*x.ratio;if(e<1)return;let a=Math.max(0,Math.floor((i.sx-e-r.originX)/r.cellW)),c=Math.min(r.cols-1,Math.floor((i.sx+e-r.originX)/r.cellW)),s=Math.max(0,Math.floor((i.sy-e-r.originY)/r.cellH)),l=Math.min(r.rows-1,Math.floor((i.sy+e-r.originY)/r.cellH)),g=i.presence*(3+9*i.stir)*t;for(let d=s;d<=l;d++){let h=(r.originY+(d+.5)*r.cellH-i.sy)/e;for(let p=a;p<=c;p++){let b=(r.originX+(p+.5)*r.cellW-i.sx)/e,C=b*b+h*h;if(C>=1)continue;let v=d*r.cols+p;X[v]<0&&Math.random()<(1-C)*(1-C)*g&&(w[v*4]=te(),F=!0)}}let A=Math.PI*e*e/(r.cellW*r.cellH);Re+=A*i.presence*(.15+4*i.stir)*t;let u=Math.min(512,Re|0);for(Re-=u;u-- >0;){let d=Math.random()*Math.PI*2,h=Math.sqrt(Math.random()),p=(1-h*h)**2;if(Math.random()>p)continue;let b=de(i.sx+Math.cos(d)*h*e,i.sy+Math.sin(d)*h*e);b<0||$(b,(.3+.7*Math.random())*(.45+.55*i.stir),.02+Math.random()*.08,.35+Math.random()*.4,B())}},Pt=t=>{let n=T.current,e=Math.max(n.speed,.5),a=1-Math.exp(-t/.05);for(let c=0;c<Y;){let s=z[c];if(N[s]>0){N[s]-=t,c++;continue}let l=W[s];if(D[s]>0?(D[s]-=t,l=n.smooth?l+(H[s]-l)*a:H[s]):l=n.smooth?l*Math.exp(-t*4/Math.max(j[s],.05)):0,l<.012&&D[s]<=0){yt(c),F=!0;continue}W[s]=l,Q[s]-=t,Q[s]<=0&&(w[s*4]=te(),Q[s]=(.045+.45*(1-l)*(1-l))*(.6+.8*Math.random())/e),w[s*4+2]=Math.round(l*255),F=!0,c++}},Lt=t=>{if(!fe)return;let n=T.current,e=!1;for(let a=0;a<R;a++){let c=q[a];if(c<0)continue;let s=He-c;if(s<0){e=!0;continue}s<t&&Math.random()<(ue[a]<n.density?.45:.12)&&$(a,.4+.5*Math.random(),.02,.35+Math.random()*.35,B());let l=n.smooth?qt(s/.35):1;w[a*4+1]=be(a,l),l>=1?q[a]=-1:e=!0}F=!0,e||(fe=!1)},Ve=t=>{if(ee=0,Fe&&(Fe=!1,Dt()),!he||document.hidden)return;let n=T.current,e=V?S((t-V)/1e3,5e-4,.05):1/60;if(V=t,He+=e,I||(Ne+=e*n.speed),Ye(),At(),n.density!==Ee){Ee=n.density;for(let u=0;u<R;u++)q[u]<0&&(w[u*4+1]=be(u));F=!0}let a=n.interactive&&i.inside&&!I?1:0;i.presence+=(a-i.presence)*(1-Math.exp(-e/.25)),Math.abs(a-i.presence)<.002&&(i.presence=a);let c=i.sx,s=i.sy,l=1-Math.exp(-e/.07);i.sx+=(i.x-i.sx)*l,i.sy+=(i.y-i.sy)*l;let g=Math.hypot(i.sx-c,i.sy-s)/x.ratio/e;if(i.stir+=(S(g/1400,0,1)-i.stir)*(1-Math.exp(-e/.12)),i.stir<.001&&(i.stir=0),Lt(e),St(e),_t(e),Ft(e),Pt(e),o.viewport(0,0,y.width,y.height),o.disable(o.BLEND),o.useProgram(ae.program),o.bindVertexArray(Xe),o.activeTexture(o.TEXTURE1),o.bindTexture(o.TEXTURE_2D,ve),F&&(o.texSubImage2D(o.TEXTURE_2D,0,0,0,r.cols,r.rows,o.RGBA,o.UNSIGNED_BYTE,w),F=!1),o.uniform1i(m.uState,1),o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,xe),o.uniform1i(m.uAtlas,0),o.uniform2i(m.uCell,r.cellW,r.cellH),o.uniform2i(m.uGrid,r.cols,r.rows),o.uniform1i(m.uAtlasColumns,r.atlasColumns),o.uniform2f(m.uResolution,y.width,y.height),o.uniform2f(m.uOrigin,r.originX,r.originY),o.uniform3fv(m.uBase,we(n.baseColor)),o.uniform1f(m.uBaseOpacity,n.baseOpacity),o.uniform3fv(m.uColors,ie),o.uniform1f(m.uEdge,n.edgeFade*Math.min(y.width,y.height)),o.uniform1f(m.uCenter,n.centerFade),o.uniform2f(m.uPointer,i.sx,i.sy),o.uniform1f(m.uRadius,Math.max(1,n.cursorRadius*x.ratio)),o.uniform1f(m.uPresence,i.presence),o.uniform1f(m.uReveal,Math.min(1,n.baseOpacity*3.5)),o.uniform1f(m.uTime,Ne),o.uniform1f(m.uFlow,n.flow),o.uniform1f(m.uFlowScale,Math.max(y.width,y.height)*.32),n.backgroundColor){let[u,d,h]=we(n.backgroundColor);o.uniform4f(m.uBackground,u,d,h,1)}else o.uniform4f(m.uBackground,0,0,0,0);o.drawArrays(o.TRIANGLES,0,3),!I&&n.speed>0||Y>0||U.length>0||fe||i.presence!==0&&i.presence!==1||i.stir>0?ee=requestAnimationFrame(Ve):V=0};function L(){!ee&&he&&!document.hidden&&(ee=requestAnimationFrame(Ve))}let Fe=!1,Dt=()=>{let t=T.current;x.width=Math.max(1,O.clientWidth),x.height=Math.max(1,O.clientHeight),x.ratio=Math.min(t.dpr||window.devicePixelRatio||1,2),y.width=Math.max(1,Math.round(x.width*x.ratio)),y.height=Math.max(1,Math.round(x.height*x.ratio)),Ye(),r.cols&&ze()},$e=()=>{Fe=!0,L()},Ke=t=>{let n=O.getBoundingClientRect(),e=t.clientX-n.left,a=t.clientY-n.top;i.inside=e>=0&&a>=0&&e<=n.width&&a<=n.height,i.x=e*x.ratio,i.y=a*x.ratio,(i.fresh||i.presence<.02)&&(i.sx=i.x,i.sy=i.y,i.fresh=!1)},Je=t=>{Ke(t),L()},Ze=t=>{Ke(t);let n=T.current;!i.inside||n.clickEffect==="none"||I||!R||(Ct(i.x,i.y),L())},me=t=>{t.pointerType!=="mouse"&&(i.inside=!1)},je=()=>{i.inside=!1,L()},Qe=()=>{V=0,L()},et=()=>{ce="",L()},tt=new ResizeObserver($e);tt.observe(O);let nt=new IntersectionObserver(t=>{he=t.some(n=>n.isIntersecting),he&&(V=0,L())});return nt.observe(O),window.addEventListener("pointermove",Je,{passive:!0}),window.addEventListener("pointerdown",Ze,{passive:!0}),window.addEventListener("pointerup",me,{passive:!0}),window.addEventListener("pointercancel",me,{passive:!0}),document.documentElement.addEventListener("pointerleave",je),document.addEventListener("visibilitychange",Qe),document.fonts?.addEventListener?.("loadingdone",et),$e(),Me.current=L,()=>{qe=!1,cancelAnimationFrame(ee),Me.current=null,tt.disconnect(),nt.disconnect(),window.removeEventListener("pointermove",Je),window.removeEventListener("pointerdown",Ze),window.removeEventListener("pointerup",me),window.removeEventListener("pointercancel",me),document.documentElement.removeEventListener("pointerleave",je),document.removeEventListener("visibilitychange",Qe),document.fonts?.removeEventListener?.("loadingdone",et),o.deleteTexture(xe),o.deleteTexture(ve),o.deleteVertexArray(Xe),o.deleteProgram(ae.program),y.isConnected||o.getExtension("WEBGL_lose_context")?.loseContext()}},[]),(0,k.useEffect)(()=>{Me.current?.()}),(0,Pe.jsx)("div",{ref:ke,className:`letter-glitch${De?` ${De}`:""}`,style:xt,...vt,children:(0,Pe.jsx)("canvas",{ref:Ie,className:"letter-glitch-canvas","aria-hidden":"true"})})},Vt=Yt;export{Vt as default};
