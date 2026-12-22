/**
 * Światło lampy na papierowej makiecie, liczone z mapy głębi pokoju (ta sama mapa co paralaksa 2.5D):
 *  - relief: normalna powierzchni z gradientu głębi (ściany i meble łapią światło z właściwej strony),
 *  - cień: marsz po mapie głębi od piksela do lampy (28 kroków z rozproszeniem: zamiast schodków delikatne ziarno, jak na papierze) — krzesło, statyw czy ramię robota
 *    rzucają prawdziwy cień, który wędruje, gdy lampa się rusza.
 * Wspólny kawałek GLSL dla rozkładania wyspy (PaperIntro) i lampy w pokojach (DepthRoom).
 * Układ: q = uv pokoju (v w dół), asp = wysokość / szerokość, lampa L = (u, v, wysokość nad tylną ścianą
 * w szerokościach pokoju). Zwraca 0..1.
 */
/** occ: siła cieni rzucanych, relief: siła cieniowania z kształtu (na krawędziach mebli mapa głębi jest rozmyta) */
export const lampGlsl = (occ: number, relief: number) => `
const float DZ=.5;
float lampAt(sampler2D dep,vec2 q,vec3 L,float asp){
  float d=texture2D(dep,q).r;
  // dwie skale gradientu: mapa ma 8 bitów, a przy samym drobnym kroku na równej ścianie wychodziły smugi
  vec2 e=vec2(.03,.03/asp);
  float gx=0.,gy=0.;
  for(int k=-1;k<=1;k++){
    vec2 s=vec2(e.y,e.x)*float(k)*.6;
    gx+=texture2D(dep,q+vec2(e.x,s.y)).r-texture2D(dep,q+vec2(-e.x,s.y)).r;
    gy+=texture2D(dep,q+vec2(s.x,e.y)).r-texture2D(dep,q+vec2(s.x,-e.y)).r;
  }
  vec3 n=normalize(vec3(-gx*DZ/.18*${relief.toFixed(2)},-gy*DZ/.18*${relief.toFixed(2)},1.5));
  vec3 to=vec3(L.x-q.x,(L.y-q.y)*asp,L.z-d*DZ);
  float r2=dot(to,to);
  float lam=clamp(dot(n,to/sqrt(r2)),0.,1.);
  float occ=0.;
  float j=(fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.5453)-.5)*.7;
  for(int i=1;i<=28;i++){
    float t=(float(i)+j)/29.;t*=t*.8+.2;
    vec2 p=q+(L.xy-q)*t;
    if(p.x<0.||p.x>1.||p.y<0.||p.y>1.)break;
    float h=mix(d*DZ,L.z,t)+.022;
    occ=max(occ,smoothstep(0.,.09+.16*t,texture2D(dep,p).r*DZ-h));
  }
  return lam*(1.-occ*${occ.toFixed(2)})/(1.+r2*1.5);
}`
