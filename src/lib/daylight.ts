// The light on the wall behind the closing section: sun through a tall window, crossing for 24 hours.
// Without a page, only the photo hangs there. `calm` is where words sit, so the light stays off it.
// It draws light only. The page lays it over the wall, the homepage and the photo with `multiply`, so those stay real, sharp HTML.
// Safari's engine doesn't always multiply a canvas, which would hide the photo. There the light is see-through instead (`clear`):
// the same on the white wall, and close to it over a picture.
export type Box = { x: number; y: number; w: number; h: number };
export type Light = { hour: number; time: number; photo: Box; page?: Box; calm?: Box; glow: [number, number, number]; dark: boolean };

const VERTEX = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
const SHARED = `
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
float band(float v,float a,float b,float s){return smoothstep(a-s,a+s,v)*(1.-smoothstep(b-s,b+s,v));}
`;
const FRAGMENT = `
precision highp float;
uniform vec2 size; uniform float scale; uniform float hour; uniform float time; uniform float dark;
uniform vec4 page; uniform vec4 photo; uniform vec4 calm; uniform float bare; uniform float clear; uniform vec3 glow;

${SHARED}float inside(vec2 p,vec4 r,float s){return band(p.x,r.x,r.x+r.z,s)*band(p.y,r.y,r.y+r.w,s);}
float away(vec2 p,vec4 r){vec2 d=abs(p-r.xy-r.zw*.5)-r.zw*.5;return length(max(d,0.));}

// How much of the window's light reaches a point on the wall. The window is in the side wall, so its picture leans and stretches as the light gets low.
float beam(vec2 q,float t){
  float across=mix(.55,3.1,t),tilt=.10+.42*sin(3.1416*t);
  float a=1.5/across; float z=q.x*a;
  float v=q.y+q.x*tilt-across*tilt-.1+.22*sin(3.1416*t);
  float s=.012+.022*max(q.x,0.);
  float open=band(z,1.,2.,s*a)*band(v,-.78,.78,s);
  float bars=(1.-band(z,1.485,1.515,s*a))*(1.-band(v,-.275,-.25,s))*(1.-band(v,.25,.275,s));
  vec2 w=vec2(z*2.4,v*2.)+vec2(sin(time*.5)*.05+sin(time*.83)*.03,cos(time*.41)*.04);
  float leaf=smoothstep(.36,.56,fbm(w*2.3+3.7));
  float reach=smoothstep(.95,.1,abs(z-1.22)*.9+(.5-v)*.42);
  return open*bars*mix(1.,.18+.82*leaf,reach);
}

void main(){
  vec2 p=vec2(gl_FragCoord.x,size.y*scale-gl_FragCoord.y)/scale;
  float U=bare>.5?page.z*.95:page.w>page.z?page.z*.72:page.w;
  vec2 q=vec2((p.x-(page.x-U*mix(.75,1.3,bare)))/U,(page.y+page.w*.5-p.y)/U);
  // On a phone the photo hangs below the page, and the window reaches it there too.
  float low=(1.-bare)*step(page.y+page.w,photo.y)*step(photo.y-40.,p.y);
  if(low>.5){float V=photo.z*.8;q=vec2((p.x-(photo.x-V*.62))/V,(photo.y+photo.w*.5-p.y)/V);}

  float t=(hour-6.4)/13.2; float sun=sin(3.1416*clamp(t,0.,1.));
  float power=smoothstep(0.,.3,sun);
  vec3 warm=mix(vec3(1.,.34,.10),vec3(1.,.82,.60),smoothstep(.05,.7,sun));
  float m=mod(hour-19.8+24.,24.)/10.4; float moon=m<1.?sin(3.1416*m):0.;
  float day=smoothstep(-.12,.35,sin(3.1416*clamp(t,-.2,1.2)));

  float isPage=inside(p,page,.4)*(1.-bare),isPhoto=inside(p,photo,.4),flat_=max(isPage,isPhoto);
  float at=clamp(t,0.,1.),am=clamp(m,0.,1.);
  // With only the photo to light, the window stays on it at every hour, and the moon is stronger.
  if(bare>.5){at=mix(.34,.66,at);am=mix(.34,.66,am);moon=smoothstep(0.,.25,moon)*2.;}
  float s=power>0.?beam(q,at):0.;
  float n=moon>0.?beam(q,am):0.;

  // Where the photo has a window of its own, one picture of the light ends before the next begins.
  float join=mix(1.,smoothstep(0.,34.,abs(p.y-photo.y+40.)),(1.-bare)*step(page.y+page.w,photo.y)); s*=join; n*=join;

  // The page and the photo stand off the wall, so they throw a shadow away from the window.
  float tt=power>.02?at:am; float k=mix(.55,3.1,tt)/1.5; vec2 throw_=vec2(-.045*k,-(.02+.05*sin(3.1416*tt)))*U;
  float blur=.010*U*(1.+k);
  float shade=1.-(1.-flat_)*max(inside(p+throw_,page,blur),inside(p+throw_*.7,photo,blur*.7));
  float near=min(away(p,page),away(p,photo))/U;
  float touch_=1.-.4*exp(-near*26.);
  float under=1.-.90*smoothstep(.0,.045,(p.y-page.y-page.w)/U);
  under=mix(under,.1+.9*smoothstep(photo.y-40.,photo.y,p.y)*(1.-smoothstep(0.,14.,p.y-photo.y-photo.w)),low);
  float off_=smoothstep(.02,.45,away(p,calm)/U);

  // Plaster: broad unevenness, trowel marks and grain, caught by the low light.
  float relief=fbm(p*vec2(.012,.02))*.5+fbm(p*.09)*.22+noise(p*.9)*.10;
  float plaster=.80+.42*(relief-.38);

  vec3 sky=mix(vec3(.0065,.0085,.015),vec3(.050,.049,.048),day);
  float lead=mix(smoothstep(page.y-U*.08,page.y+U*.08,p.y),off_,bare);
  float room=.55+.45*smoothstep(1.5,.0,length((p-page.xy-page.zw*.5)/vec2(page.z*1.1,page.w*1.3)));
  vec3 wall=(sky*room*touch_+(warm*s*power*.34+vec3(.24,.36,.62)*n*moon*.14)*shade*mix(.07,1.,lead)*under)*plaster;
  float out_=away(p,page)/U;
  wall+=glow*glow*(.10*exp(-out_*5.)+.030*exp(-out_*1.5))*mix(1.,.22,power)*(1.-flat_)*mix(1.,.55,1.-under)*mix(.35,1.,lead)*plaster;

  // The page shines by itself, so it can always be read; the photo is lit by the room and the page.
  vec3 onPage=mix(vec3(.74,.75,.78),vec3(.52,.515,.51),power)+warm*s*power*.85+vec3(.3,.42,.7)*n*moon*.22;
  vec3 onPhoto=mix(vec3(.24,.255,.30)*(1.+.25*bare),vec3(.42,.42,.415),day)+warm*s*power*.9+vec3(.3,.42,.7)*n*moon*.2;

  // In light mode the wall is pale, the words on it dark, and it ends in the white of the page.
  vec3 paleSky=mix(vec3(.60,.64,.73),vec3(.74,.725,.70),day)*mix(.93,1.,room)*mix(.82,1.,touch_);
  vec3 pale=(paleSky*mix(.80,1.,shade)+(warm*s*power*.42+vec3(.24,.32,.46)*n*moon*.45)*shade)*(1.+.35*(plaster-.8));
  wall=mix(pale,wall,dark); onPage=mix(onPage*1.3,onPage,dark); onPhoto=mix(onPhoto*1.45,onPhoto,dark);
  vec3 c=mix(wall,onPhoto,isPhoto); c=mix(c,onPage,isPage);

  float edge=smoothstep(0.,U*.3,p.y)*smoothstep(4.,min(U*.42,150.),size.y-p.y);
  c=mix(c,mix(vec3(1.),vec3(.0008),dark),1.-edge);
  c=pow(clamp(c,0.,1.),vec3(.4545));
  c+=(hash(gl_FragCoord.xy+fract(time))-.5)/170.;
  float least=min(c.r,min(c.g,c.b));
  gl_FragColor=clear>.5?vec4((c-least)*mix(1.,.35,flat_),1.-least):vec4(c,1.);
}`;

// Safari's engine gets the see-through light.
function seeThrough(canvas: HTMLCanvasElement) {
  const clear = navigator.vendor.startsWith("Apple");
  if (clear) canvas.style.mixBlendMode = "normal";
  return clear;
}

// The footer's large words: one wide window's light, with the same leaves, whose middle and width can move.
const WORDS = `
precision highp float;
uniform vec2 size; uniform float scale; uniform float x; uniform float wide; uniform float time; uniform float dark; uniform float clear;
${SHARED}
void main(){
  vec2 p=vec2(gl_FragCoord.x,size.y*scale-gl_FragCoord.y)/scale;
  float v=p.y/size.y, u=(p.x/size.x-x)/wide+.5-(v-.5)*.16*size.y/size.x;
  // One line has more room above and below than three, so its light can fade for longer.
  float three=step(.5,size.y/size.x);
  float lean=v+(u-.5)*mix(.16,.08,three), haze=mix(.14,.08,three), from=mix(.14,.09,three);
  float soft=.006+.02*max(u,0.);
  float open=band(u,0.,1.,soft+.02)*band(lean,from,1.-from,haze);
  open*=smoothstep(-.02,.09,p.x/size.x)*smoothstep(1.02,.91,p.x/size.x)*smoothstep(0.,.09,v)*smoothstep(1.,.91,v);
  float gap=.007/wide;
  float bars=(1.-.7*band(u,.333-gap,.333+gap,soft*.8))*(1.-.7*band(u,.667-gap,.667+gap,soft*.8));
  vec2 w=vec2(p.x*.8+p.y*.5,p.y)/300.+vec2(sin(time*.5)*.09,cos(time*.41)*.07);
  float leaf=smoothstep(.32,.60,fbm(w*2.2+1.7));
  float reach=smoothstep(.1,.6,abs(u-.42)+(.45-v)*.5);
  float s=open*bars*mix(1.,.4+.6*leaf,reach);
  float plaster=1.+.10*(fbm(p*.09)-.47)+.07*(noise(p*.9)-.5);
  vec3 warm=mix(vec3(1.,.91,.76),vec3(1.,.80,.60),smoothstep(.1,1.1,u));
  vec3 night=mix(vec3(.196),warm*plaster,s);
  // In light mode it is the closing section's pale wall, fading to the white page, with the window's light on it.
  float fade=mix(.34,.20,three), wall=smoothstep(0.,fade,v)*smoothstep(1.,1.-fade,v);
  float edge=mix(.22,.13,three);
  float day=band(u,0.,1.,soft)*band(lean,edge,1.-edge,.012+.02*max(u,0.))*bars*mix(1.,.25+.75*leaf,reach);
  vec3 white=mix(vec3(1.),mix(vec3(.885,.878,.865),vec3(1.,.988,.955),day),wall);
  vec3 c=mix(white,night,dark);
  c+=(hash(gl_FragCoord.xy)-.5)/170.*mix(wall,open,dark);
  float least=min(c.r,min(c.g,c.b));
  gl_FragColor=clear>.5?vec4((c-least)*mix(1.,.15,dark),1.-least):vec4(c,1.);
}`;

// A canvas filled by the light, or nothing where the browser can't.
function filled(canvas: HTMLCanvasElement, fragment: string, alpha: boolean) {
  const gl = canvas.getContext("webgl", { alpha, antialias: false, powerPreference: "low-power" });
  if (!gl) return;
  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(program, 0, "a");
  gl.vertexAttribPointer(gl.getAttribLocation(program, "a"), 2, gl.FLOAT, false, 0, 0);
  const at = (name: string) => gl.getUniformLocation(program, name);
  const [size, scaled] = [at("size"), at("scale")];
  // Sharp enough for the plaster, and never more than 1.6 million dots.
  const fit = () => {
    if (gl.isContextLost()) return false;
    const { clientWidth: w, clientHeight: h } = canvas;
    const scale = Math.min(devicePixelRatio || 1, 2, Math.sqrt(1.6e6 / (w * h)));
    const [cw, ch] = [Math.round(w * scale), Math.round(h * scale)];
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
      gl.viewport(0, 0, cw, ch);
    }
    gl.uniform2f(size, w, ch / scale);
    gl.uniform1f(scaled, scale);
    return true;
  };
  return { gl, at, fit };
}

// Returns a function that draws one moment on the closing section's wall.
export function daylight(canvas: HTMLCanvasElement): ((light: Light) => void) | undefined {
  const clear = seeThrough(canvas);
  const c = filled(canvas, FRAGMENT, clear);
  if (!c) return;
  const { gl, at, fit } = c;
  const u = { hour: at("hour"), time: at("time"), dark: at("dark"), page: at("page"), photo: at("photo"), calm: at("calm"), bare: at("bare"), clear: at("clear"), glow: at("glow") };

  return ({ hour, time, page, photo, calm, glow, dark }) => {
    if (!fit()) return;
    gl.uniform1f(u.clear, clear ? 1 : 0);
    gl.uniform1f(u.hour, hour);
    gl.uniform1f(u.time, time);
    gl.uniform1f(u.dark, dark ? 1 : 0);
    const main = page ?? photo;
    gl.uniform1f(u.bare, page ? 0 : 1);
    gl.uniform4f(u.page, main.x, main.y, main.w, main.h);
    gl.uniform4f(u.calm, calm?.x ?? 0, calm?.y ?? 0, calm?.w ?? 0, calm?.h ?? 0);
    gl.uniform4f(u.photo, photo.x, photo.y, photo.w, photo.h);
    gl.uniform3f(u.glow, ...glow);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

export function wordlight(canvas: HTMLCanvasElement): ((light: { x: number; wide: number; time: number; dark: boolean }) => void) | undefined {
  const clear = seeThrough(canvas);
  const c = filled(canvas, WORDS, clear);
  if (!c) return;
  const { gl, at, fit } = c;
  const u = { x: at("x"), wide: at("wide"), time: at("time"), dark: at("dark"), clear: at("clear") };
  return ({ x, wide, time, dark }) => {
    if (!fit()) return;
    gl.uniform1f(u.clear, clear ? 1 : 0);
    gl.uniform1f(u.x, x);
    gl.uniform1f(u.wide, wide);
    gl.uniform1f(u.time, time);
    gl.uniform1f(u.dark, dark ? 1 : 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}
