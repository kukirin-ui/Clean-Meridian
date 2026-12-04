/* Meridian Core's black hole, made of fibres (3.0.32, docs/plans/living-meridian.md section 4; the owner's Master Spec
   sections 5 and 6, and his reference: thousands of thin luminous strands with depth).
   Everything here is drawn on the GPU in one HDR pass and a bloom:
   - the vortex: thousands of fibres spiral into a funnel that reaches into the screen, faster towards the throat, and
     pile up into the event horizon; a share of them falls on into the throat, behind Aurora;
   - the equalizer: radial strands around the horizon, nearly still at rest (ambient mode), raised only by real events;
   - the threads: each part of Meridian is tied to the hole by a bundle of fibres that fans out and dives into the funnel;
   - the sparks: light that runs down a bundle when its part really beats, eaten at the horizon.
   The canvas opens inside the horizon, so Aurora's face (a video under it) shows through the dark.
   MeridianHole.create(canvas) -> { ok, size(w, h, px), frame(state) }. No state of its own beyond the GL objects. */
(function () {
  'use strict';
  var W = window;
  if (W.MeridianHole) return;
  var MAXA = 40, MAXS = 64, FPB = 22, SEG = 44, TSEG = 36, ASTR = 14, ASEG = 14, RSTR = 10, RSEG = 8;

  var COMMON = '#version 300 es\nprecision highp float;\n' +
    'uniform vec2 uView;uniform vec2 uC;uniform float uR;uniform float uF;uniform float uZ;uniform vec2 uTilt;uniform float uT;uniform float uGain;uniform float uCam;\n' +
    'float hs(float n){return fract(sin(n*12.9898+4.1414)*43758.5453);}\n' +
    'vec4 proj(vec3 p){float cy=cos(uTilt.x),sy=sin(uTilt.x),cx=cos(uTilt.y),sx=sin(uTilt.y);\n' +
    ' p=vec3(p.x*cy+p.z*sy,p.y,-p.x*sy+p.z*cy);p=vec3(p.x,p.y*cx-p.z*sx,p.y*sx+p.z*cx);\n' +
    ' p.z-=uCam;if(uF+p.z<6.)return vec4(3.,3.,3.,1.);float k=uF/(uF+p.z);vec2 s=uC+p.xy*k;return vec4(s.x/uView.x*2.-1.,1.-s.y/uView.y*2.,0.,1.);}\n' +
    'float RW(){return uR*(uF+uZ)/uF;}\n';

  /* the vortex: one fibre per instance, a line strip of SEG points */
  var VORTEX_VS = COMMON + 'out vec3 vc;\nvoid main(){float i=float(gl_InstanceID),s=float(gl_VertexID)/' + (SEG - 1) + '.;\n' +
    ' float h1=hs(i+.11),h2=hs(i+7.3),h3=hs(i+3.7),h4=hs(i+9.1),h5=hs(i+5.53);float Rw=RW();\n' +
    ' float kind=h5<.78?0.:h5<.82?1.:2.;\n' +   /* 0 the spiral, 1 the horizon, 2 the throat */
    ' float r0=kind==0.?Rw*(1.04+.85*pow(h1,1.6)):kind==1.?Rw*(1.+.012*h1):Rw*(.995+.02*h1);\n' +
    ' float r1=kind==0.?Rw*(1.055+.07*h2):kind==1.?Rw*(.998+.01*h2):Rw*(.2+.35*h2);\n' +
    ' float r=mix(r0,r1,pow(s,kind==0.?.8:1.));\n' +
    ' float span=kind==0.?(1.7+3.4*h3):kind==1.?(.6+1.6*h3):(1.+1.8*h3);\n' +
    ' float arm=floor(h4*6.);float th0=kind==0.?arm*1.0472+(h3-.5)*.38*(1.+h1):h4*6.2832;float om=.2*pow(Rw/max(r,1.),1.5);float th=th0+s*span+uT*om;\n' +
    ' float z=kind==2.?uZ*(1.+3.2*s*s):uZ*pow(clamp(Rw/r,0.,1.),2.4);\n' +
    ' float wob=sin(th*3.+h1*20.+uT*.5)*Rw*.03*(1.-s)*(kind==0.?1.:.2);\n' +
    ' vec3 p=vec3(cos(th)*(r+wob),sin(th)*(r+wob),z+sin(th*2.+h2*9.)*uZ*.05);\n' +
    ' float b=.03+.97*pow(h2,7.);float edge=sin(3.14159*s);\n' +
    ' float hot=smoothstep(Rw*1.7,Rw,r);\n' +
    ' float gold=kind==0.?mod(arm,2.):step(.5,h3);vec3 col=mix(vec3(.42,.14,1.),vec3(1.,.48,.06),gold)*(gold>.5?1.25:1.);\n' +
    ' col=mix(col,vec3(1.,.86,.66),hot*hot*hot*.35);if(h1>.97)col=vec3(.4,.72,1.);\n' +
    ' float a=(kind==1.?.5+b*2.:b)*edge*(kind==2.?(1.-s)*.55:1.);\n' +
    ' vc=col*a*uGain;gl_Position=proj(p);}';

  /* the horizon's light gaps (the owner's equalizer, 3.0.32): the horizon is a ring of light broken into NG arcs; the dark
     gaps between them breathe, light leaks out through them in rays, and a real event opens its gap wide: a burst of rays
     and a glint that runs along the ring. Three draws: the arcs, the rays, the glints. */
  var ARC_VS = COMMON + 'uniform float uEq[48];uniform float uAmb;out vec3 vc;\nvoid main(){int g=gl_InstanceID/' + ASTR + ';float l=float(gl_InstanceID%' + ASTR + ');float s=float(gl_VertexID)/' + (ASEG - 1) + '.;\n' +
    ' float fg=float(g);float ev=uEq[g];float ev2=uEq[(g+47)%48];\n' +
    ' float br=.5+.5*sin(uT*.55+fg*1.9)*sin(uT*.23+fg*.7);\n' +
    ' float wA=pow(hs(fg*7.7),3.),wB=pow(hs((fg-1.)*7.7+(fg<.5?48.*7.7:0.)),3.);float brB=.5+.5*sin(uT*.55+(fg-1.)*1.9)*sin(uT*.23+(fg-1.)*.7);\n' +
    ' float gapA=.004+.26*wA*(.45+.55*br)*uAmb+.2*ev;float gapB=.004+.26*wB*(.45+.55*brB)*uAmb+.2*ev2;\n' +
    ' float a0=(fg-1.)/48.*6.2832+gapB*.5,a1=fg/48.*6.2832-gapA*.5;float a=mix(a0,a1,s);\n' +
    ' float h=hs(l*3.1+fg*17.);float Rw=RW();float r=Rw*(1.002+.014*h+.004*sin(s*9.+uT+h*20.));\n' +
    ' float tB=clamp(gapB*3.,.0,.3)+.001,tA=clamp(gapA*3.,.0,.3)+.001;float taper=smoothstep(0.,tB,s)*smoothstep(1.,1.-tA,s);\n' +
    ' vec3 col=mix(vec3(1.,.6,.2),vec3(1.,.9,.75),pow(h,3.));col=mix(col,vec3(.6,.35,1.),step(.78,h));\n' +
    ' vc=col*(.6+2.2*pow(h,2.))*taper*uGain*3.2;gl_Position=proj(vec3(cos(a)*r,sin(a)*r,uZ));}';
  var RAY_VS = COMMON + 'uniform float uEq[48];uniform float uAmb;out vec3 vc;\nvoid main(){int g=gl_InstanceID/' + RSTR + ';float l=float(gl_InstanceID%' + RSTR + ');float s=float(gl_VertexID)/' + (RSEG - 1) + '.;\n' +
    ' float fg=float(g);float ev=uEq[g];float h=hs(l*5.3+fg*11.);float h2=hs(l*2.7+fg*3.);\n' +
    ' float br=.5+.5*sin(uT*.55+fg*1.9)*sin(uT*.23+fg*.7);\n' +
    ' float ac=fg/48.*6.2832+(h-.5)*(.02+.1*ev);float Rw=RW();\n' +
    ' float wA=pow(hs(fg*7.7),3.);float len=(.05+.5*wA)*(.12+.88*pow(h2,1.5))*(.45+.55*br)*uAmb+ev*(.3+.9*h2);\n' +
    ' float r=Rw*(1.0+len*s);float a=ac+s*s*.12*(h2-.3);\n' +   /* the rays curl a little with the disk */
    ' vec3 col=mix(vec3(1.,.7,.35),vec3(1.,.95,.85),ev);\n' +
    ' vc=col*(1.-s)*(1.-s)*((.15+1.4*wA)*br*uAmb+2.6*ev)*(.4+.6*h)*uGain*2.6;gl_Position=proj(vec3(cos(a)*r,sin(a)*r,uZ*(1.-.25*s)));}';
  var GLINT_VS = COMMON + 'uniform float uEq[48];uniform float uPx;out vec3 vc;\nvoid main(){int g=gl_InstanceID;float ev=uEq[g];float j=float(gl_VertexID);\n' +
    ' if(ev<.04){gl_Position=vec4(3.,3.,3.,1.);gl_PointSize=0.;vc=vec3(0.);return;}\n' +
    ' float a=float(g)/48.*6.2832+(1.-ev)*.9-j*.025;float Rw=RW()*1.008;\n' +
    ' vc=vec3(1.,.9,.75)*ev*(1.-j/6.)*2.4*uGain;gl_PointSize=uPx*(9.-j*1.2)*(.5+ev*.5);gl_Position=proj(vec3(cos(a)*Rw,sin(a)*Rw,uZ));}';

  /* the threads: FPB fibres for each of up to MAXA anchors (a part's card) */
  var THREAD_VS = COMMON + 'uniform vec4 uA[' + MAXA + '];uniform vec3 uAC[' + MAXA + '];uniform float uSel;out vec3 vc;\n' +
    'vec3 bz(vec3 a,vec3 b,vec3 c,vec3 d,float t){float u=1.-t;return u*u*u*a+3.*u*u*t*b+3.*u*t*t*c+t*t*t*d;}\n' +
    'void main(){int k=gl_InstanceID/' + FPB + ';float f=float(gl_InstanceID%' + FPB + ');vec4 A=uA[k];\n' +
    ' if(A.w<=0.){gl_Position=vec4(3.,3.,3.,1.);vc=vec3(0.);return;}\n' +
    ' float s=float(gl_VertexID)/' + (TSEG - 1) + '.;float Rw=RW();vec2 a=A.xy-uC;float a0=atan(a.y,a.x);float a1=a0+.95;\n' +
    ' vec3 P0=vec3(a,0.),P1=vec3(a*.55,uZ*.04),P2=vec3(cos(a0+.42)*Rw*1.55,sin(a0+.42)*Rw*1.55,uZ*.4),P3=vec3(cos(a1)*Rw,sin(a1)*Rw,uZ);\n' +
    ' vec3 p=bz(P0,P1,P2,P3,s);vec3 q=bz(P0,P1,P2,P3,min(1.,s+.01));vec2 d=normalize(q.xy-p.xy+1e-4);vec2 n=vec2(-d.y,d.x);\n' +
    ' float hf=hs(f*1.37+float(k)*31.7);float fan=sin(3.14159*min(1.,s*1.1+.05));\n' +
    ' p.xy+=n*((hf-.5)*16.*fan+sin(uT*.7+hf*30.+s*8.)*2.2*fan);\n' +
    ' float b=(.18+.82*pow(hs(f*7.1+float(k)),3.))*A.w*smoothstep(0.,.06,s);\n' +
    ' vec3 col=mix(uAC[k],vec3(1.,.72,.38),smoothstep(.55,1.,s));\n' +
    ' vc=col*b*(abs(float(k)-uSel)<.5?3.:1.)*uGain*2.6;gl_Position=proj(p);}';

  /* the sparks: a short train of points along a bundle's middle */
  var SPARK_VS = COMMON + 'uniform vec4 uA[' + MAXA + '];uniform vec4 uS[' + MAXS + '];uniform float uPx;out vec3 vc;\n' +
    'vec3 bz(vec3 a,vec3 b,vec3 c,vec3 d,float t){float u=1.-t;return u*u*u*a+3.*u*u*t*b+3.*u*t*t*c+t*t*t*d;}\n' +
    'void main(){vec4 S=uS[gl_InstanceID];float j=float(gl_VertexID);float s=S.y-j*.014;\n' +
    ' if(S.w<=0.||s<0.||s>1.){gl_Position=vec4(3.,3.,3.,1.);gl_PointSize=0.;vc=vec3(0.);return;}\n' +
    ' vec4 A=uA[int(S.x)];float Rw=RW();vec2 a=A.xy-uC;float a0=atan(a.y,a.x);float a1=a0+.95;\n' +
    ' vec3 p=bz(vec3(a,0.),vec3(a*.55,uZ*.04),vec3(cos(a0+.42)*Rw*1.55,sin(a0+.42)*Rw*1.55,uZ*.4),vec3(cos(a1)*Rw,sin(a1)*Rw,uZ),s);\n' +
    ' vc=(S.z>.5?vec3(1.,.3,.4):vec3(1.,.86,.6))*(1.-j/8.)*2.2*uGain;gl_PointSize=uPx*(7.-j*.7)*(1.-s*.45);gl_Position=proj(p);}';

  /* the world inside: the Knowledge Tree, its branches made of strands; aBr: x, y, z of a point on a branch, the branch's
     seed and how thick the branch is there. uRot turns it, uIn brings it near as the camera arrives. */
  var TREE_VS = '#version 300 es\nprecision highp float;in vec4 aP;in vec2 aB;uniform vec2 uView;uniform vec2 uC;uniform float uRot;uniform float uTip;uniform float uIn;uniform float uT;uniform float uGain;uniform float uLit;out vec3 vc;\n' +
    'float hs(float n){return fract(sin(n*12.9898+4.1414)*43758.5453);}\n' +
    'void main(){float i=float(gl_InstanceID);float sd=aB.x+i*7.31;vec3 j=vec3(hs(sd),hs(sd+1.7),hs(sd+3.1))-.5;\n' +
    ' vec3 p=aP.xyz+j*aB.y*(1.+.15*sin(uT*.6+sd));\n' +
    ' float sway=sin(uT*.4+aP.y*.012)*aP.w*.06;p.x+=sway;\n' +
    ' float c=cos(uRot),s=sin(uRot);p=vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);float ct=cos(uTip),st=sin(uTip);p=vec3(p.x,p.y*ct-p.z*st,p.y*st+p.z*ct);\n' +
    ' float sc=mix(.25,1.,uIn);p*=sc;p.z+=520.;float k=700./max(p.z+180.,40.);vec2 q=uC+p.xy*k;\n' +
    ' float lvl=aP.w;vec3 col=mix(vec3(1.,.62,.22),vec3(.55,.3,1.),clamp(lvl,0.,1.));col=mix(col,vec3(.45,.8,1.),step(.93,hs(sd*3.)));\n' +
    ' float depth=clamp(1.3-(p.z-380.)/400.,.25,1.2);\n' +
    ' vc=col*(.45+.55*pow(hs(sd*5.),3.))*depth*uIn*uGain*(1.+uLit*2.)*(2.4-lvl*1.1);gl_Position=vec4(q.x/uView.x*2.-1.,1.-q.y/uView.y*2.,0.,1.);}';

  /* the code field: Meridian's own lines of code, one quad per line, in layers of depth between each card and the hole;
     a part's lines light up when it beats (uLit), a band runs down them like a cursor. aQ: the screen point the line sits
     behind, its depth, its length in characters; aU: where it is in the atlas; aN: its part, its place in the district. */
  var CODE_VS = COMMON + 'in vec4 aQ;in vec4 aU;in vec2 aN;uniform float uLit[48];uniform float uCW;uniform float uLH;out vec2 tuv;out float lit;out float fade;out vec2 scr;\n' +
    'void main(){vec2 c=vec2(float(gl_VertexID&1),float(gl_VertexID>>1));float z=aQ.z;\n' +
    ' vec2 rel=(aQ.xy-uC)*(uF+z)/uF;float w=aQ.w*uCW,h=uLH;\n' +
    ' vec4 P=proj(vec3(rel+vec2(c.x*w-w*.5,(c.y-.5)*h),z));gl_Position=P;\n' +
    ' scr=vec2((P.x+1.)*.5*uView.x,(1.-P.y)*.5*uView.y);tuv=mix(aU.xy,aU.zw,vec2(c.x,c.y));\n' +
    ' float L=uLit[int(aN.x)];float band=exp(-pow(fract(uT*.35+aN.x*.13)*14.-aN.y*.55,2.)*.5);lit=L*(.55+.45*band);\n' +
    ' fade=clamp(1.25-z/1500.,.25,1.)*(.75+.25*sin(uT*.3+aN.y*1.7+aN.x));}';
  var CODE_FS = '#version 300 es\nprecision highp float;in vec2 tuv;in float lit;in float fade;in vec2 scr;out vec4 o;uniform sampler2D atl;uniform vec2 uC;uniform float uHole;uniform float uGain;\n' +
    'void main(){if(uHole>0.&&length(scr-uC)<uHole)discard;float a=texture(atl,tuv).r;\n' +
    ' vec3 col=mix(vec3(.55,.42,1.)*.16,vec3(1.,.78,.45)*1.1,lit);o=vec4(col*a*fade*uGain,1.);}';

  var LINE_FS = '#version 300 es\nprecision highp float;in vec3 vc;out vec4 o;void main(){o=vec4(vc,1.);}';
  var POINT_FS = '#version 300 es\nprecision highp float;in vec3 vc;out vec4 o;void main(){vec2 d=gl_PointCoord-.5;float g=exp(-dot(d,d)*14.);o=vec4(vc*g,1.);}';

  var QUAD_VS = '#version 300 es\nin vec2 p;out vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  var DOWN_FS = '#version 300 es\nprecision highp float;in vec2 uv;out vec4 o;uniform sampler2D t;uniform vec2 px;\n' +
    'void main(){vec3 c=texture(t,uv).rgb*.25;c+=texture(t,uv+px*vec2(1,1)).rgb*.1875+texture(t,uv+px*vec2(-1,1)).rgb*.1875+texture(t,uv+px*vec2(1,-1)).rgb*.1875+texture(t,uv+px*vec2(-1,-1)).rgb*.1875;o=vec4(c,1.);}';
  var BLUR_FS = '#version 300 es\nprecision highp float;in vec2 uv;out vec4 o;uniform sampler2D t;uniform vec2 dir;\n' +
    'void main(){vec3 c=texture(t,uv).rgb*.227;c+=(texture(t,uv+dir*1.385).rgb+texture(t,uv-dir*1.385).rgb)*.316;c+=(texture(t,uv+dir*3.231).rgb+texture(t,uv-dir*3.231).rgb)*.07;o=vec4(c,1.);}';
  /* the background: deep indigo, slow nebula, faint stars (the code field comes on top of it) */
  var COMP_FS = '#version 300 es\nprecision highp float;in vec2 uv;out vec4 o;uniform sampler2D sc;uniform sampler2D b1;uniform sampler2D b2;\n' +
    'uniform vec2 uView;uniform vec2 uC;uniform float uR;uniform float uT;uniform float uFace;uniform float uIn;\n' +
    'float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}\n' +
    'float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}\n' +
    'float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n2(p);p=p*2.03+7.1;a*=.5;}return v;}\n' +
    'void main(){vec2 css=vec2(uv.x,1.-uv.y)*uView;vec2 d=css-uC;float r=length(d);vec2 rd=d/max(r,1.);\n' +
    ' vec2 q=css/uView.y;\n' +
    ' vec3 bg=vec3(.008,.005,.02)+vec3(.18,.06,.32)*pow(fb(q*2.3+vec2(uT*.006,0.)),2.6)*1.1+vec3(.3,.13,.03)*pow(fb(q*3.1+vec2(5.,uT*.004)),3.5)*.9;\n' +
    ' float st=h2(floor(css*.7));bg+=vec3(.85,.85,1.)*step(.9982,st)*(.4+.6*sin(uT*.9+st*70.));\n' +
    ' bg*=.55+.45*smoothstep(uR*.9,uR*4.,r);\n' +
    ' float ca=.0016*smoothstep(uR,uR*3.,r);vec2 o2=vec2(rd.x,-rd.y)*ca;\n' +   /* a little chromatic fringe away from the centre */
    ' vec3 s=vec3(texture(sc,uv+o2).r,texture(sc,uv).g,texture(sc,uv-o2).b);\n' +
    ' vec3 c=s+texture(b1,uv).rgb*.9+texture(b2,uv).rgb*.8;\n' +
    ' c=1.-exp(-c*1.1);\n' +
    ' float inside=1.-smoothstep(uR*.86,uR*.985,r);\n' +
    ' float lum=max(c.r,max(c.g,c.b));\n' +
    ' float rr=r/uR;vec3 deep=vec3(.16,.07,.34)*exp(-rr*rr*5.)*.55+vec3(.9,.8,1.)*step(.9965,h2(floor(css*.9)+floor(uT*.2)))*exp(-rr*rr*3.)*.5;\n' +
    ' vec3 sky=vec3(.02,.012,.05)+vec3(.2,.08,.42)*pow(fb(q*1.6+vec2(0.,uT*.01)),2.)*1.3+vec3(.05,.2,.35)*pow(fb(q*2.4-7.),3.)*.9+vec3(.9,.85,1.)*step(.9975,h2(floor(css*.6)))*.7;\n' +
    ' deep=mix(deep*(1.+uIn*6.),sky,smoothstep(.15,1.,uIn));\n' +
    ' vec3 col=c+bg*(1.-inside)+deep*inside*(1.-uFace);float dark=mix(.2,.92,smoothstep(.2,.95,r/uR));float a=mix(1.,max(dark,clamp(lum*1.3,0.,1.)),inside*uFace);\n' +
    ' o=vec4(col*(inside*uFace>0.?1.:1.),a);}';

  function smoothstep(a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
  function create(canvas, opt) {
    opt = opt || {};
    var gl = null;
    try { gl = canvas.getContext('webgl2', { antialias: false, alpha: true, premultipliedAlpha: true, depth: false, stencil: false, powerPreference: 'high-performance' }); } catch (e) { gl = null; }
    if (!gl) return { ok: false };
    var hdr = !!gl.getExtension('EXT_color_buffer_float');
    function sh(t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; }
    function prog(vs, fs) {
      var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs));
      gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (var i = 0; i < n; i++) { var a = gl.getActiveUniform(p, i), nm = a.name.replace(/\[0\]$/, ''); u[nm] = gl.getUniformLocation(p, a.name); }
      return { p: p, u: u };
    }
    var P;
    try {
      P = { code: prog(CODE_VS, CODE_FS), tree: prog(TREE_VS, LINE_FS), vortex: prog(VORTEX_VS, LINE_FS), arc: prog(ARC_VS, LINE_FS), ray: prog(RAY_VS, LINE_FS), glint: prog(GLINT_VS, POINT_FS), thread: prog(THREAD_VS, LINE_FS), spark: prog(SPARK_VS, POINT_FS),
        down: prog(QUAD_VS, DOWN_FS), blur: prog(QUAD_VS, BLUR_FS), comp: prog(QUAD_VS, COMP_FS) };
    } catch (e) { try { console.warn('Core hole: ' + e.message); } catch (er) { } return { ok: false, why: e.message }; }
    /* the Knowledge Tree's shape: a trunk, branches to the sixth level, and roots; deterministic (same tree every time) */
    var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    var TV = [], TB = [], nBr = 0;
    function branch(x, y, z, d, len, w, lvl) {
      var id = nBr++, bend = [(rnd() - .5) * .7, (rnd() - .5) * .3, (rnd() - .5) * .7], n = 6, prev = null;
      for (var i = 0; i <= n; i++) {
        var t = i / n, q = [x + (d[0] * t + bend[0] * t * t * .5) * len, y + (d[1] * t + bend[1] * t * t * .5) * len, z + (d[2] * t + bend[2] * t * t * .5) * len];
        if (prev) { TV.push(prev[0], prev[1], prev[2], lvl / 6, q[0], q[1], q[2], lvl / 6); TB.push(id * 13.7, w * (1 - .45 * (t - 1 / n)), id * 13.7, w * (1 - .45 * t)); }
        prev = q;
      }
      var end = prev, nd = [d[0] + bend[0] * .5, d[1] + bend[1] * .5, d[2] + bend[2] * .5], l = Math.hypot(nd[0], nd[1], nd[2]); nd = [nd[0] / l, nd[1] / l, nd[2] / l];
      if (lvl >= 6 || len < 14) return;
      var kids = lvl < 2 ? 3 : rnd() < .55 ? 2 : 3;
      for (var k = 0; k < kids; k++) {
        var a = (k / kids) * Math.PI * 2 + rnd() * 1.2, spread = .45 + rnd() * .35;
        var c = [nd[0] + Math.cos(a) * spread, nd[1] * (.9 + rnd() * .2) - (d[1] < 0 ? .12 : -.12), nd[2] + Math.sin(a) * spread], cl = Math.hypot(c[0], c[1], c[2]);
        branch(end[0], end[1], end[2], [c[0] / cl, c[1] / cl, c[2] / cl], len * (.68 + rnd() * .1), w * .62, lvl + 1);
      }
    }
    branch(0, 230, 0, [0, -1, 0], 150, 11, 0);
    for (var r0 = 0; r0 < 5; r0++) { var ra = r0 / 5 * Math.PI * 2; branch(0, 230, 0, [Math.cos(ra) * .8, .55, Math.sin(ra) * .8], 60, 6, 4); }   /* the roots */
    var tbufP = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, tbufP); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(TV), gl.STATIC_DRAW);
    var tbufB = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, tbufB); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(TB), gl.STATIC_DRAW);
    var tvao = gl.createVertexArray(); gl.bindVertexArray(tvao);
    var lP = gl.getAttribLocation(P.tree.p, 'aP'), lB = gl.getAttribLocation(P.tree.p, 'aB');
    gl.bindBuffer(gl.ARRAY_BUFFER, tbufP); gl.enableVertexAttribArray(lP); gl.vertexAttribPointer(lP, 4, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, tbufB); gl.enableVertexAttribArray(lB); gl.vertexAttribPointer(lB, 2, gl.FLOAT, false, 0, 0);
    var TCOUNT = TV.length / 4;

    /* the code field's atlas: every line once, white on black, one channel; 4096 x 2048, 8 columns of 146 lines */
    var CW = 6.6, LH = 14, COLW = 512, atlas = null, RECT = [], codeSets = { out: null, inside: null };
    function codeText(lines) {
      var c = document.createElement('canvas'); c.width = 4096; c.height = 2048; var x = c.getContext('2d');
      x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#fff'; x.font = '11px monospace'; x.textBaseline = 'middle';
      var per = Math.floor(c.height / LH); RECT = [];
      lines.forEach(function (t, i) {
        var col = Math.floor(i / per), row = i % per; if (col >= 8) return;
        var px0 = col * COLW + 2, py = row * LH + LH / 2; x.fillText(t, px0, py);
        var w = Math.min(COLW - 4, Math.ceil(x.measureText(t).width) + 2);
        RECT.push([px0 / c.width, row * LH / c.height, (px0 + w) / c.width, (row + 1) * LH / c.height, w / CW]);
      });
      atlas = atlas || gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, atlas);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, c);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return RECT.length;
    }
    /* items: { line (index into the atlas), x, y (the screen point), z (depth), n (part slot 0..47), k (place in its district) } */
    function codeLayout(which, items) {
      var cs = codeSets[which] || (codeSets[which] = { vao: gl.createVertexArray(), q: gl.createBuffer(), u: gl.createBuffer(), n: gl.createBuffer(), count: 0 });
      var Q = [], Uv = [], Nn = [];
      items.forEach(function (it) { var r = RECT[it.line]; if (!r) return; Q.push(it.x, it.y, it.z, r[4]); Uv.push(r[0], r[1], r[2], r[3]); Nn.push(it.n, it.k); });
      cs.count = Q.length / 4;
      gl.bindVertexArray(cs.vao);
      [[cs.q, Q, 'aQ', 4], [cs.u, Uv, 'aU', 4], [cs.n, Nn, 'aN', 2]].forEach(function (b) {
        var loc = gl.getAttribLocation(P.code.p, b[2]); if (loc < 0) return;
        gl.bindBuffer(gl.ARRAY_BUFFER, b[0]); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(b[1]), gl.DYNAMIC_DRAW);
        gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, b[3], gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(loc, 1);
      });
      gl.bindVertexArray(null);
    }
    function drawCode(which, st, holeR, gain) {
      var cs = codeSets[which]; if (!cs || !cs.count || !atlas || gain < .01) return;
      var u = common(P.code, st); gl.uniform1fv(u.uLit, st.lit || new Float32Array(48)); gl.uniform1f(u.uCW, CW); gl.uniform1f(u.uLH, LH);
      gl.uniform1f(u.uHole, holeR); gl.uniform1f(u.uGain, gain);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, atlas); gl.uniform1i(u.atl, 0);
      gl.bindVertexArray(cs.vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, cs.count); gl.bindVertexArray(empty);
    }
    var vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    var quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var empty = gl.createVertexArray();
    function target(w, h) {
      var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, hdr ? gl.RGBA16F : gl.RGBA8, w, h, 0, gl.RGBA, hdr ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      var f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      return { t: t, f: f, w: w, h: h };
    }
    function drop(x) { if (x) { gl.deleteTexture(x.t); gl.deleteFramebuffer(x.f); } }
    var T = {}, view = [1, 1], px = 1;
    function size(w, h, scale) {
      view = [w, h]; px = scale; canvas.width = Math.max(1, Math.round(w * scale)); canvas.height = Math.max(1, Math.round(h * scale));
      ['sc', 'a1', 'b1', 'a2', 'b2'].forEach(function (k) { drop(T[k]); });
      var W0 = canvas.width, H0 = canvas.height;
      T.sc = target(W0, H0); T.a1 = target(W0 >> 2, H0 >> 2); T.b1 = target(W0 >> 2, H0 >> 2); T.a2 = target(W0 >> 3, H0 >> 3); T.b2 = target(W0 >> 3, H0 >> 3);
    }
    function common(pr, s) {
      var u = pr.u; gl.useProgram(pr.p);
      if (u.uView) gl.uniform2f(u.uView, view[0], view[1]); if (u.uC) gl.uniform2f(u.uC, s.cx, s.cy); if (u.uR) gl.uniform1f(u.uR, s.r);
      if (u.uF) gl.uniform1f(u.uF, s.focal); if (u.uZ) gl.uniform1f(u.uZ, s.depth); if (u.uTilt) gl.uniform2f(u.uTilt, s.tilt[0], s.tilt[1]);
      if (u.uCam) gl.uniform1f(u.uCam, s.cam || 0);
      if (u.uT) gl.uniform1f(u.uT, s.t); if (u.uGain) gl.uniform1f(u.uGain, s.gain * Math.min(1.6, canvas.height / 1720));   /* one-pixel fibres: the same light at any resolution */
      return u;
    }
    var A = new Float32Array(MAXA * 4), AC = new Float32Array(MAXA * 3), S = new Float32Array(MAXS * 4);
    function pass(prog, src, dst, set) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, dst ? dst.f : null); gl.viewport(0, 0, dst ? dst.w : canvas.width, dst ? dst.h : canvas.height);
      gl.useProgram(prog.p); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, src.t); if (prog.u.t) gl.uniform1i(prog.u.t, 0);
      if (set) set(prog.u); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    function frame(s) {
      var zoom = s.zoom || 0, Rw = s.r * (s.focal + s.depth) / s.focal;
      var cam = Math.pow(zoom, 1.6) * (s.depth + s.focal * .96), outer = 1 - smoothstep(.72, .97, zoom), inner = smoothstep(.5, 1, zoom);
      var rVis = Rw * s.focal / Math.max(s.focal * .02, s.focal + s.depth - cam);
      s.cam = cam; var g0 = s.gain; s.gain = g0 * outer;
      /* 1 the scene, additive, in HDR */
      gl.bindFramebuffer(gl.FRAMEBUFFER, T.sc.f); gl.viewport(0, 0, T.sc.w, T.sc.h);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.bindVertexArray(empty);
      if (outer > .01) {
      drawCode('out', s, rVis * 1.02, outer * (s.codeGain || 1));
      gl.bindVertexArray(empty);
      common(P.vortex, s); gl.drawArraysInstanced(gl.LINE_STRIP, 0, SEG, s.fibres);
      var u = common(P.arc, s); gl.uniform1fv(u.uEq, s.eq); gl.uniform1f(u.uAmb, s.ambient); gl.drawArraysInstanced(gl.LINE_STRIP, 0, ASEG, 48 * ASTR);
      u = common(P.ray, s); gl.uniform1fv(u.uEq, s.eq); gl.uniform1f(u.uAmb, s.ambient); gl.drawArraysInstanced(gl.LINE_STRIP, 0, RSEG, 48 * RSTR);
      u = common(P.glint, s); gl.uniform1fv(u.uEq, s.eq); gl.uniform1f(u.uPx, px); gl.drawArraysInstanced(gl.POINTS, 0, 6, 48);
      A.fill(0); AC.fill(0); var n = Math.min(MAXA, s.anchors.length);
      for (var i = 0; i < n; i++) { var a = s.anchors[i]; A[i * 4] = a.x; A[i * 4 + 1] = a.y; A[i * 4 + 3] = a.w; AC[i * 3] = a.c[0]; AC[i * 3 + 1] = a.c[1]; AC[i * 3 + 2] = a.c[2]; }
      u = common(P.thread, s); gl.uniform4fv(u.uA, A); gl.uniform3fv(u.uAC, AC); gl.uniform1f(u.uSel, s.sel == null ? -9 : s.sel);
      gl.drawArraysInstanced(gl.LINE_STRIP, 0, TSEG, n * FPB);
      S.fill(0); var m = Math.min(MAXS, s.sparks.length);
      for (var j = 0; j < m; j++) { var q = s.sparks[j]; S[j * 4] = q.k; S[j * 4 + 1] = q.s; S[j * 4 + 2] = q.bad ? 1 : 0; S[j * 4 + 3] = 1; }
      if (m) { u = common(P.spark, s); gl.uniform4fv(u.uA, A); gl.uniform4fv(u.uS, S); gl.uniform1f(u.uPx, px); gl.drawArraysInstanced(gl.POINTS, 0, 8, m); }
      }
      s.gain = g0;
      if (inner > .01 && s.inner) {   /* the world inside: the tree, and the parts that live there tied to its heart */
        var I = s.inner;
        drawCode('inside', { cx: I.cx, cy: I.cy, r: 10, focal: 900, depth: 0, tilt: [0, 0], t: s.t, gain: g0, cam: 0, lit: I.codeLit || s.lit }, 0, inner * (s.codeGain || 1));
        gl.useProgram(P.tree.p); u = P.tree.u; gl.bindVertexArray(tvao);
        gl.uniform2f(u.uView, view[0], view[1]); gl.uniform2f(u.uC, I.cx, I.cy); gl.uniform1f(u.uRot, I.rot); gl.uniform1f(u.uTip, I.tip || 0);
        gl.uniform1f(u.uIn, inner); gl.uniform1f(u.uT, s.t); gl.uniform1f(u.uGain, g0 * Math.min(1.6, canvas.height / 1720)); gl.uniform1f(u.uLit, I.lit || 0);
        gl.drawArraysInstanced(gl.LINES, 0, TCOUNT, 14);
        gl.bindVertexArray(empty);
        var si = { cx: I.hx, cy: I.hy, r: 10, focal: 900, depth: 0, tilt: [0, 0], t: s.t, gain: g0 * inner, cam: 0 };
        A.fill(0); AC.fill(0); n = Math.min(MAXA, I.anchors.length);
        for (i = 0; i < n; i++) { a = I.anchors[i]; A[i * 4] = a.x; A[i * 4 + 1] = a.y; A[i * 4 + 3] = a.w; AC[i * 3] = a.c[0]; AC[i * 3 + 1] = a.c[1]; AC[i * 3 + 2] = a.c[2]; }
        u = common(P.thread, si); gl.uniform4fv(u.uA, A); gl.uniform3fv(u.uAC, AC); gl.uniform1f(u.uSel, I.sel == null ? -9 : I.sel);
        gl.drawArraysInstanced(gl.LINE_STRIP, 0, TSEG, n * FPB);
        S.fill(0); m = Math.min(MAXS, I.sparks.length);
        for (j = 0; j < m; j++) { q = I.sparks[j]; S[j * 4] = q.k; S[j * 4 + 1] = q.s; S[j * 4 + 2] = q.bad ? 1 : 0; S[j * 4 + 3] = 1; }
        if (m) { u = common(P.spark, si); gl.uniform4fv(u.uA, A); gl.uniform4fv(u.uS, S); gl.uniform1f(u.uPx, px); gl.drawArraysInstanced(gl.POINTS, 0, 8, m); }
      }
      gl.disable(gl.BLEND);
      /* 2 bloom: a quarter and an eighth, each blurred */
      pass(P.down, T.sc, T.a1, function (u) { gl.uniform2f(u.px, 1 / T.sc.w, 1 / T.sc.h); });
      pass(P.blur, T.a1, T.b1, function (u) { gl.uniform2f(u.dir, 1 / T.a1.w, 0); }); pass(P.blur, T.b1, T.a1, function (u) { gl.uniform2f(u.dir, 0, 1 / T.a1.h); });
      pass(P.down, T.a1, T.a2, function (u) { gl.uniform2f(u.px, 1 / T.a1.w, 1 / T.a1.h); });
      pass(P.blur, T.a2, T.b2, function (u) { gl.uniform2f(u.dir, 1.5 / T.a2.w, 0); }); pass(P.blur, T.b2, T.a2, function (u) { gl.uniform2f(u.dir, 0, 1.5 / T.a2.h); });
      /* 3 the picture */
      pass(P.comp, T.sc, null, function (u) {
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, T.a1.t); gl.uniform1i(u.b1, 1);
        gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, T.a2.t); gl.uniform1i(u.b2, 2);
        gl.uniform1i(u.sc, 0); gl.uniform2f(u.uView, view[0], view[1]); gl.uniform2f(u.uC, s.cx, s.cy); gl.uniform1f(u.uR, rVis); gl.uniform1f(u.uIn, inner); gl.uniform1f(u.uT, s.t); gl.uniform1f(u.uFace, s.face ? 1 : 0);
      });
    }
    return { ok: true, hdr: hdr, size: size, frame: frame, gl: gl, MAXA: MAXA, codeText: codeText, codeLayout: codeLayout };
  }
  W.MeridianHole = { create: create };
})();
