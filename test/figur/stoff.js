'use strict';
// Haut, Stoffe und Augen: alles im Shader aus der Ruhelage gerechnet – keine Bilddateien, keine Nähte im Muster.
const FIGUR_STOFF = (() => {
  const RAUSCH = `
float h13(vec3 p){p=fract(p*.3183099+vec3(.1,.2,.3));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float rs(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return rs(p)*.57+rs(p*2.13+7.1)*.29+rs(p*4.37+3.3)*.14;}
`;
  const KOPF_V = `attribute vec4 at; varying vec3 vRest; varying vec3 vRestN; varying vec4 vAt;`;
  const V = `vRest=position; vRestN=normal; vAt=at;`;
  const BUMP = `
#ifdef USE_BUMP_H
 { vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition);
   float dx=dFdx(gH), dy=dFdy(gH);
   vec3 r1=cross(sy,normal), r2=cross(normal,sx); float det=dot(sx,r1);
   vec3 grad=sign(det)*(dx*r1+dy*r2);
   normal=normalize(abs(det)*normal-grad); }
#endif`;
  function einbau(mat, uni, frag, schluessel) {
    mat.skinning = true;
    mat.extensions = { derivatives: true };
    mat.defines = Object.assign(mat.defines || {}, { USE_BUMP_H: '' });
    mat.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, uni);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + KOPF_V).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + V);
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vRest; varying vec3 vRestN; varying vec4 vAt;\nfloat gH; float gR; float gM; vec3 gC; float gGlanz;\n' + RAUSCH + frag.kopf)
        .replace('#include <color_fragment>', '#include <color_fragment>\n' + frag.farbe + '\ndiffuseColor.rgb=gC;')
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gR;')
        .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=gM;')
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + BUMP)
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + (frag.leucht || ''));
    };
    mat.customProgramCacheKey = () => schluessel;
    return mat;
  }

  // ---------- Kleidung und Haar ----------
  const KLEID = `
uniform vec3 uHaar; uniform vec3 uFarbe[21]; uniform float uNass; uniform float uBand;
// verschwindet fein gemustertes aus der Ferne, statt zu flimmern
float fein(float f){ return clamp(1.35-length(fwidth(vRest))*f*1.6,0.,1.); }
vec3 tarnWald(vec3 p){
 vec3 q=p+vec3(rs(p*23.),rs(p*23.+9.),rs(p*23.+17.))*.035;
 float a=fb(q*vec3(13.,9.,13.)), b=fb(q*vec3(21.,15.,21.)+31.), c=fb(q*vec3(36.,27.,36.)+57.);
 vec3 f=vec3(.145,.16,.075);
 f=mix(f,vec3(.235,.21,.11),smoothstep(.49,.51,a));
 f=mix(f,vec3(.062,.085,.035),smoothstep(.55,.57,b));
 f=mix(f,vec3(.09,.062,.04),smoothstep(.62,.63,c));
 f=mix(f,vec3(.33,.31,.19),smoothstep(.70,.71,fb(q*55.+4.))*.8);
 return f;
}
vec3 tarnSchnee(vec3 p){
 vec3 q=p+vec3(rs(p*19.),rs(p*19.+5.),rs(p*19.+11.))*.045;
 vec3 f=vec3(.80,.82,.84);
 f=mix(f,vec3(.55,.58,.60),smoothstep(.55,.60,fb(q*vec3(12.,8.,12.))));
 f=mix(f,vec3(.23,.20,.16),smoothstep(.66,.69,fb(q*vec3(34.,13.,34.)+21.)));
 f=mix(f,vec3(.10,.09,.08),smoothstep(.74,.76,fb(q*vec3(70.,22.,70.)+3.)));
 return f;
}
`;
  const KLEID_F = `
{
 int st=int(floor(vAt.x*255.+.5));
 float ton=vAt.y*255./128.;
 float naht=vAt.z*255./10000.;
 vec3 p=vRest; vec3 n=normalize(vRestN);
 gC=uFarbe[0]; gR=.9; gM=0.; gH=0.; gGlanz=0.;
 #define F(i) uFarbe[i]
 // Gewebe-Richtung: waagrecht um den Körper (u) und senkrecht (v)
 float u=(abs(n.x)>abs(n.z)?p.z:p.x), v=p.y;
 if(st==1){ // Wolle: Zopfrippen und Fasern
  float rip=sin(u*6.2831/.0105); float masch=sin(v*6.2831/.006+abs(fract(u/.0105)-.5)*5.);
  float fa=rs(p*420.);
  gC=F(1)*(.86+.28*rs(p*160.)+.1*masch*fein(170.))*(1.+.08*rip*fein(95.)); gR=1.;
  gH=(.0011*rip*fein(95.)+.00055*masch*fein(170.)+.0006*fa*fein(420.));
  if(ton<.7){ float r2=sin(u*6.2831/.0062); gH=.0012*r2*fein(160.); gC=F(1)*(.8+.16*r2*fein(160.)); ton=1.; }
 } else if(st==2||st==8){ // Loden: dicht verfilzt, rau, meliert
  float a=rs(p*260.), b=rs(p*95.+3.), c=rs(p*31.);
  gC=F(st)*(.72+.35*a+.22*b)*(.92+.16*c); gR=1.; gH=.0009*a*fein(260.)+.0012*b*fein(95.);
 } else if(st==3||st==20){ // Regenstoff: glatt, leicht glänzend, weiche Knitter
  gC=F(st)*(.95+.1*rs(p*30.)); gR=.34; gH=.0016*rs(p*vec3(28.,45.,28.))+.00018*rs(p*500.)*fein(500.); gGlanz=.6;
 } else if(st==4){ gC=tarnWald(p); gR=.93; gH=.0005*rs(p*230.)*fein(230.)+.0012*rs(p*48.);
 } else if(st==5){ gC=tarnSchnee(p); gR=.82; gH=.0004*rs(p*230.)*fein(230.)+.0012*rs(p*48.);
 } else if(st==6){ gC=F(6)*(.93+.14*rs(p*180.)); gR=.72; gH=.0005*sin(u*6.2831/.004)*sin(v*6.2831/.004)*fein(250.)+.001*rs(p*40.);
  // Reflexstreifen: zwei um den Rumpf, je einer um die Unterarme
  float a=p.y-uBand; float band=max(step(abs(a-.085),.024),step(abs(a-.175),.024))*step(abs(p.x),.21); band=max(band,step(.5,vAt.w));
  if(band>.5){ gC=vec3(.6,.62,.64)*(.9+.2*rs(p*700.)*fein(700.)); gR=.24; gM=.55; gH*=.3; gGlanz=1.; ton=1.; }
 } else if(st==7){ // Jeans: Köper schräg, an Knien und Vorderseite heller
  float k=sin((u+v)*6.2831/.0042); float hell=smoothstep(.45,.85,fb(p*vec3(14.,5.,14.)))*smoothstep(-.1,.8,n.z);
  gC=F(7)*(.86+.16*k*fein(240.)+.2*rs(vec3(u*520.,v*60.,p.z*40.)))*(1.+.42*hell); gR=.88; gH=.00045*k*fein(240.);
 } else if(st==9){ // Leder: Narben, Abrieb, etwas Glanz
  float a=rs(p*190.), b=rs(p*75.+11.);
  gC=F(9)*(.85+.22*rs(p*24.)+.12*b); gR=.46+.2*rs(p*37.); gH=.00055*abs(a-.5)*fein(190.)+.0009*abs(b-.5)*fein(75.); gGlanz=.2;
 } else if(st==10){ // gestepptes Winterfutter
  float s=abs(sin(v*3.1416/.034));
  gC=F(10)*(.9+.16*rs(p*120.)); gR=.62; gH=.0028*pow(s,.35)+.0002*rs(p*400.)*fein(400.);
 } else if(st==11){ gC=F(11)*(.94+.1*rs(p*20.))*(1.-.0); gR=.24; gH=.0006*rs(p*55.); gGlanz=1.;
  if(p.y<.05) gC=mix(gC,vec3(.11,.09,.06),.35*smoothstep(.5,.75,fb(p*70.))*(1.-smoothstep(.02,.05,p.y)));
 } else if(st==12){ float a=rs(p*330.); gC=F(12)*(.85+.3*a)*(.92+.16*rs(p*30.)); gR=1.; gH=.0005*a*fein(330.);
 } else if(st==13){ // Haar: Strähnen in Wuchsrichtung, äußere Lagen durchbrochen
  float lage=vAt.w*255.;
  vec3 q=vec3(p.x*(p.y>1.?1.:1.),p.y,p.z);
  float w=atan(p.x,p.z+.001);
  float s=rs(vec3(p.x*750.+rs(p*38.)*3.,p.y*120.,p.z*750.));
  float s2=rs(vec3(p.x*260.,p.y*38.,p.z*260.)+5.);
  float rand=smoothstep(0.,.011,naht);
  if(lage<250. && s*.62+s2*.38 < (lage-40.)/250.+(1.-rand)*.62) discard;
  gC=uHaar*(.55+.9*s*fein(700.)+(1.-fein(700.))*.45+.35*s2); gR=.55; gH=.0012*s*fein(700.)+.0012*s2; gGlanz=.25;
  if(lage>=250.) { gC=uHaar*.6; }
 } else if(st==14){ gC=F(14)*(.85+.3*rs(p*300.)); gR=.34; gM=.7; gGlanz=.4;
 } else if(st==15){ gC=vec3(.62,.64,.66)*(.9+.2*rs(p*700.)*fein(700.)); gR=.22; gM=.55; gGlanz=1.;
 } else if(st==16){ float w=sin(u*6.2831/.0035)*sin(v*6.2831/.0035); gC=F(16)*(.84+.22*rs(p*190.)+.1*w*fein(280.))*(.9+.2*fb(p*22.)); gR=.95; gH=.00045*w*fein(280.)+.0014*rs(p*38.);
 } else if(st==17){ gC=vec3(.028,.03,.03); gR=.42; gH=.0003*rs(p*350.)*fein(350.);
 } else if(st==18){ gC=vec3(.02,.04,.06); gR=.04; gM=.6; gGlanz=1.;
 } else if(st==19){ gC=vec3(.035,.028,.022)*(.9+.3*rs(p*90.)); gR=.85; gH=.0016*step(.5,fract(p.z/.019))*step(p.y,.0);
 }
 if(st!=4&&st!=5&&st!=13&&st!=15) gC*=clamp(ton,.4,1.8); else if(st!=13&&st!=15) gC*=mix(1.,clamp(ton,.4,1.8),.8);
 // Steppnähte: zwei Stichreihen neben der Naht, die Naht selbst als Rille
 if(naht<.012 && st!=13){
  float rille=1.-smoothstep(.0006,.0022,naht);
  float stich=(1.-smoothstep(.0007,.0014,abs(naht-.0048)))*step(.45,fract((p.y+p.x*.7+p.z*.7)/.0075))*fein(220.);
  gC*=1.-.38*rille; gH-=.0012*rille;
  vec3 garn = st==7 ? vec3(.42,.24,.08) : gC*1.9+.02;
  gC=mix(gC,garn,stich*.85);
 }
 if(uNass>0.){ gR=mix(gR,.25,uNass*.5); }
}
`;
  function kleid() {
    const farben = ['#888888', '#4a5138', '#4d5535', '#1f3b44', '#000000', '#000000', '#e86414', '#27374f', '#4a4636', '#4a2d18', '#2b2f33', '#203322', '#3b3a2c', '#000000', '#8d7a5a', '#cccccc', '#55502f', '#000000', '#000000', '#000000', '#233238'].map(c => new THREE.Color(c).convertSRGBToLinear());
    const uni = { uHaar: { value: new THREE.Color('#3a2417') }, uFarbe: { value: farben }, uNass: { value: 0 }, uBand: { value: .97 } };
    const mat = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, envMapIntensity: .6 });
    einbau(mat, uni, { kopf: KLEID, farbe: KLEID_F }, 'figur-kleid');
    mat.userData.uni = uni;
    return mat;
  }

  // ---------- Haut ----------
  const HAUT = `uniform vec3 uHaut; uniform vec3 uLippe; uniform vec3 uHaar; uniform float uStoppel; uniform float uKopfWeg;
float fein(float f){ return clamp(1.35-length(fwidth(vRest))*f*1.6,0.,1.); }`;
  const HAUT_F = `
{
 int st=int(floor(vAt.x*255.+.5)); vec3 p=vRest;
 if(vRest.y>uKopfWeg) discard;
 gM=0.; gGlanz=0.;
 float poren=rs(p*900.), fleck=fb(p*55.), grob=fb(p*14.+3.);
 gC=uHaut*(.94+.12*fleck)*(.96+.08*grob);
 gC=mix(gC,gC*vec3(1.05,.9,.86),smoothstep(.55,.8,fb(p*130.)));
 gR=.54+.14*poren; gH=.0002*poren*fein(900.)+.00022*rs(p*330.)*fein(330.)+.00016*rs(vec3(p.x*120.,p.y*420.,p.z*120.))*fein(420.);
 if(st>6){ // Brauen und Wimpern (Stoffnummer Haar)
   if(vAt.y*255.<50. && st==13){ if(fract(p.x*640.+p.y*90.)>.62) discard; gC=uHaar*.22; } else gC=uHaar*.75; gR=.6; gH=0.; }
 else {
   float t=vAt.y*255.; float rot=clamp(t/127.,0.,1.), nagel=smoothstep(150.,235.,t);
   gC=mix(gC,gC*vec3(1.07,.78,.74),rot*(1.-nagel)*.5);
   float sp=smoothstep(.55,.75,rs(p*1100.))*fein(800.)+.4*(1.-fein(800.));
   gC=mix(gC,gC*.55+uHaar*.25,vAt.z*uStoppel*(.3+.7*sp));
   float li=smoothstep(.3,.62,vAt.w+(rs(p*600.)-.5)*.06);
   gC=mix(gC,uLippe*(.92+.16*rs(vec3(p.x*900.,p.y*90.,p.z*300.))),li*.82);
   gR=mix(gR,.36,li); gH=mix(gH,.0003*rs(vec3(p.x*700.,p.y*60.,p.z*200.)),li); gGlanz=.3*li;
   gC=mix(gC,vec3(.6,.33,.3),nagel*.35); gR=mix(gR,.3,nagel); gH*=1.-nagel;
   gC*=1.-.07*smoothstep(.8,.9,rs(p*260.+19.))*fein(260.);
 }
}
`;
  const HAUT_L = `totalEmissiveRadiance+=diffuseColor.rgb*vec3(.075,.030,.020);`;
  function haut() {
    const uni = { uHaut: { value: new THREE.Color() }, uLippe: { value: new THREE.Color() }, uHaar: { value: new THREE.Color() }, uStoppel: { value: 1 }, uKopfWeg: { value: 99 } };
    const mat = new THREE.MeshStandardMaterial({ envMapIntensity: .5 });
    mat.morphTargets = true;
    einbau(mat, uni, { kopf: HAUT, farbe: HAUT_F, leucht: HAUT_L }, 'figur-haut');
    mat.userData.uni = uni;
    return mat;
  }

  // ---------- Augen: Lederhaut, Iris, Pupille, fester Glanzpunkt ----------
  const AUGE_F = `
{
 vec3 d=normalize(vAuge); float w=acos(clamp(dot(d,normalize(vec3(uBlick,1.))),-1.,1.));
 vec3 weiss=vec3(.56,.52,.49)*(.93+.14*rs(d*9.));
 weiss=mix(weiss,vec3(.5,.24,.2),smoothstep(.6,1.3,w)*.6+smoothstep(.62,.75,rs(d*vec3(26.,60.,26.)))*.15);
 float fa=rs(vec3(atan(d.y,d.x)*22.,w*14.,1.));
 vec3 iris=uIris*(.6+.85*fa)*mix(1.35,.75,smoothstep(.2,.44,w));
 vec3 c=mix(iris,weiss,smoothstep(.45,.49,w));
 c=mix(c,uIris*.22,smoothstep(.40,.45,w)*(1.-smoothstep(.45,.5,w)));
 c=mix(vec3(.004),c,smoothstep(.16,.19,w));
 gC=c; gR=.08; gM=0.; gH=0.; gGlanz=1.;
}`;
  const AUGE_L = `
 totalEmissiveRadiance+=vec3(1.)*pow(max(0.,dot(normalize(geometry_n),normalize(vec3(.28,.34,.9)))),420.)*.75;
 totalEmissiveRadiance+=vec3(.6,.7,.85)*pow(max(0.,dot(normalize(geometry_n),normalize(vec3(-.3,-.12,.94)))),700.)*.3;
 totalEmissiveRadiance+=diffuseColor.rgb*.07;`;
  function auge() {
    const uni = { uIris: { value: new THREE.Color('#5a3a20') }, uBlick: { value: new THREE.Vector2() } };
    const mat = new THREE.MeshStandardMaterial({ envMapIntensity: .7 });
    mat.skinning = true;
    mat.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, uni);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aAuge; varying vec3 vAuge;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAuge=aAuge;');
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vAuge; uniform vec3 uIris; uniform vec2 uBlick; float gH,gR,gM,gGlanz; vec3 gC;\n' + RAUSCH)
        .replace('#include <color_fragment>', AUGE_F + '\ndiffuseColor.rgb=gC;')
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gR;')
        .replace('#include <emissivemap_fragment>', 'vec3 geometry_n=normalize(vNormal);\n' + AUGE_L);
    };
    mat.customProgramCacheKey = () => 'figur-auge';
    mat.userData.uni = uni;
    return mat;
  }
  // Gesichtsnetz: Maschen ausgeschnitten
  function netz() {
    const mat = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 1 });
    einbau(mat, {}, {
      kopf: 'float fein(float f){return clamp(1.35-length(fwidth(vRest))*f*1.6,0.,1.);}', farbe: `
{ vec3 p=vRest; float w=atan(p.x,p.z)*.12; vec2 g=vec2(w/.0075,p.y/.0075); vec2 f=abs(fract(vec2(g.x+g.y,g.x-g.y)*.7)-.5);
 if(max(f.x,f.y)<.36) discard;
 gC=vec3(.035,.042,.022)*(.7+.6*rs(p*60.)); gR=1.; gM=0.; gH=0.; }` }, 'figur-netz');
    return mat;
  }
  return { kleid, haut, auge, netz };
})();
