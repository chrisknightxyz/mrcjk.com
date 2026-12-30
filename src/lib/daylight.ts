// The light on the wall behind the closing section: sun through a tall window, crossing for 24 hours.
// It draws light only. The page lays it over the wall, the homepage and the photo with `multiply`, so those stay real, sharp HTML.
export type Box = { x: number; y: number; w: number; h: number };
export type Light = { hour: number; time: number; page: Box; photo: Box; glow: [number, number, number]; fade: number };

const VERTEX = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
const FRAGMENT = `
precision highp float;
uniform vec2 size; uniform float scale; uniform float hour; uniform float time; uniform float fade;
uniform vec4 page; uniform vec4 photo; uniform vec3 glow;

float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
float band(float v,float a,float b,float s){return smoothstep(a-s,a+s,v)*(1.-smoothstep(b-s,b+s,v));}
float inside(vec2 p,vec4 r,float s){return band(p.x,r.x,r.x+r.z,s)*band(p.y,r.y,r.y+r.w,s);}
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
  float U=page.w>page.z?page.z*.72:page.w;
  vec2 q=vec2((p.x-(page.x-U*.75))/U,(page.y+page.w*.5-p.y)/U);

  float t=(hour-6.4)/13.2; float sun=sin(3.1416*clamp(t,0.,1.));
  float power=smoothstep(0.,.3,sun);
  vec3 warm=mix(vec3(1.,.34,.10),vec3(1.,.82,.60),smoothstep(.05,.7,sun));
  float m=mod(hour-19.8+24.,24.)/10.4; float moon=m<1.?sin(3.1416*m):0.;
  float day=smoothstep(-.12,.35,sin(3.1416*clamp(t,-.2,1.2)));

  float isPage=inside(p,page,.4),isPhoto=inside(p,photo,.4),flat_=max(isPage,isPhoto);
  float at=clamp(t,0.,1.),am=clamp(m,0.,1.);
  float s=power>0.?beam(q,at):0.;
  float n=moon>0.?beam(q,am):0.;

  // The page and the photo stand off the wall, so they throw a shadow away from the window.
  float tt=power>.02?at:am; float k=mix(.55,3.1,tt)/1.5; vec2 throw_=vec2(-.045*k,-(.02+.05*sin(3.1416*tt)))*U;
  float blur=.010*U*(1.+k);
  float shade=1.-(1.-flat_)*max(inside(p+throw_,page,blur),inside(p+throw_*.7,photo,blur*.7));
  float near=min(away(p,page),away(p,photo))/U;
  float touch_=1.-.4*exp(-near*26.);
  float under=1.-.90*smoothstep(.0,.045,(p.y-page.y-page.w)/U);

  // Plaster: broad unevenness, trowel marks and grain, caught by the low light.
  float relief=fbm(p*vec2(.012,.02))*.5+fbm(p*.09)*.22+noise(p*.9)*.10;
  float plaster=.80+.42*(relief-.38);

  vec3 sky=mix(vec3(.0065,.0085,.015),vec3(.050,.049,.048),day);
  float lead=smoothstep(page.y-U*.13,page.y+U*.08,p.y);
  float room=.55+.45*smoothstep(1.5,.0,length((p-page.xy-page.zw*.5)/vec2(page.z*1.1,page.w*1.3)));
  vec3 wall=(sky*room*touch_+(warm*s*power*.34+vec3(.24,.36,.62)*n*moon*.14)*shade*mix(.07,1.,lead)*under)*plaster;
  float out_=away(p,page)/U;
  wall+=glow*glow*(.10*exp(-out_*5.)+.030*exp(-out_*1.5))*mix(1.,.22,power)*(1.-flat_)*mix(1.,.55,1.-under)*mix(.35,1.,lead)*plaster;

  // The page shines by itself, so it can always be read; the photo is lit by the room and the page.
  vec3 onPage=mix(vec3(.74,.75,.78),vec3(.52,.515,.51),power)+warm*s*power*.85+vec3(.3,.42,.7)*n*moon*.22;
  vec3 onPhoto=mix(vec3(.24,.255,.30),vec3(.42,.42,.415),day)+warm*s*power*.9+vec3(.3,.42,.7)*n*moon*.2;
  vec3 c=mix(wall,onPhoto,isPhoto); c=mix(c,onPage,isPage);

  float edge=smoothstep(0.,U*.42,p.y)*smoothstep(0.,U*.34,size.y-p.y);
  c=mix(c,vec3(.00304),(1.-edge)*fade);
  c=pow(clamp(c,0.,1.),vec3(.4545));
  c+=(hash(gl_FragCoord.xy+fract(time))-.5)/170.;
  gl_FragColor=vec4(c,1.);
}`;

// Returns a function that draws one moment, or nothing where the browser can't.
export function daylight(canvas: HTMLCanvasElement): ((light: Light) => void) | undefined {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power" });
  if (!gl) return;
  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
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
  const u = { size: at("size"), scale: at("scale"), hour: at("hour"), time: at("time"), fade: at("fade"), page: at("page"), photo: at("photo"), glow: at("glow") };

  return ({ hour, time, page, photo, glow, fade }) => {
    if (gl.isContextLost()) return;
    const { clientWidth: w, clientHeight: h } = canvas;
    // Sharp enough for the plaster, and never more than 1.6 million dots.
    const scale = Math.min(devicePixelRatio || 1, 2, Math.sqrt(1.6e6 / (w * h)));
    const [cw, ch] = [Math.round(w * scale), Math.round(h * scale)];
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
      gl.viewport(0, 0, cw, ch);
    }
    gl.uniform2f(u.size, w, ch / scale);
    gl.uniform1f(u.scale, scale);
    gl.uniform1f(u.hour, hour);
    gl.uniform1f(u.time, time);
    gl.uniform1f(u.fade, fade);
    gl.uniform4f(u.page, page.x, page.y, page.w, page.h);
    gl.uniform4f(u.photo, photo.x, photo.y, photo.w, photo.h);
    gl.uniform3f(u.glow, ...glow);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}
