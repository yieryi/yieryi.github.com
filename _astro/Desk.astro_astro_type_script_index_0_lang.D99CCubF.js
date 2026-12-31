var e=e=>document.querySelector(e),t=e(`#stage`),n=e(`#still`),r=e(`#stage canvas`),i=e(`.workspace output`),a=matchMedia(`(prefers-reduced-motion: reduce)`),o=document.documentElement.lang!==`en`,s=document.querySelector(`[data-theme-toggle]`),c=o?[`台灯`,`代码`,`地形`,`玻璃结`,`咖啡`]:[`Lamp`,`Code`,`Terrain`,`Glass`,`Coffee`],l=o?[`点击台灯切换昼夜`,`点击左屏，运行或暂停代码`,`点击右屏，切换地形与流光`,`点击玻璃结，切换折射色彩`,`点击咖啡杯，升起一缕热气`]:[`Switch lighting`,`Toggle code animation`,`Switch shader`,`Change glass colors`,`Toggle steam`],u=()=>Number(document.documentElement.dataset.theme===`dark`),d=[u(),0,0,0,0],f=d.slice(),p=[`night`,`code`,`terrain`,`jewel`,`steam`],m=[0,0],h=[0,0],g=0,_=!1,v=c.map((t,n)=>{let r=document.createElement(`button`);return r.textContent=t,r.title=l[n],r.onclick=()=>x(n),r.onmouseenter=r.onfocus=()=>y(n+1),r.onmouseleave=r.onblur=()=>y(0),e(`.desk-controls`).append(r),r});function y(e){g=e,t.style.cursor=e?`pointer`:``,i.textContent=e?l[e-1]:o?`点击台灯切换昼夜 · 试试两块屏幕`:`Tap the lamp or either monitor`,v.forEach((t,n)=>t.classList.toggle(`active`,d[n]===1||e===n+1))}function b(){d[0]=u(),v.forEach((e,t)=>e.setAttribute(`aria-pressed`,!!d[t]+``)),y(g)}function x(e){e===0?s.click():d[e]=1-d[e],b(),i.textContent=(o?[[`日间 · 自然光`,`夜间 · 暖灯已点亮`],[`左屏 · 已暂停`,`左屏 · 代码运行中`],[`右屏 · 数字地形`,`右屏 · 流光 Shader`],[`玻璃结 · 原色`,`玻璃结 · 色散`],[`咖啡 · 静置`,`咖啡 · 热气升起`]]:[[`Day`,`Night`],[`Code paused`,`Code running`],[`Terrain`,`Waves`],[`Original`,`Dispersion`],[`Still`,`Steam`]])[e][d[e]]}new MutationObserver(b).observe(document.documentElement,{attributes:!0,attributeFilter:[`data-theme`]}),b();function S(e){let t=r.getBoundingClientRect(),n=((e.clientX-t.left)/t.width-.5)*2,i=((e.clientY-t.top)/t.height-.5)*2,a=n/.94,o=i/.94;for(let e=0;e<3;e++){let e=a*.5+.5,t=o*.5+.5,r=Math.min(1,Math.max(0,(Math.hypot((e-.3)*1.25,(t-.7)*.9)-.22)/.14)),s=.3-.72*t-.36*(1-r*r*(3-2*r))+.1*Math.sin(e*3.14),c=1+a*h[0]*.029+o*h[1]*.018;a=(n*c-h[0]*.085*s)/.94,o=(i*c-h[1]*.1*s)/.94}return n=(a+1)*768,i=(o+1)*512,n>1110&&n<1320&&i<206||n>1250&&Math.abs(i-1.03*(n-1210))<48&&n<1475||n>1330&&n<1475&&i>179&&i<530?1:n>380&&n<788&&i>83+.08*(n-380)&&i<342+.1*(n-380)?2:n>=788&&n<1168&&i>122+.14*(n-788)&&i<385+.15*(n-788)&&n+i<1530?3:n>1090&&n<1340&&i>320&&i<562?4:n>900&&n<1060&&i>451&&i<606?5:0}window.addEventListener(`pointermove`,e=>{a.matches||(m=[e.clientX/innerWidth*2-1,e.clientY/innerHeight*2-1])}),t.onpointermove=e=>{let t=S(e);(_||t===1)&&t!==g&&y(t)},t.onpointerleave=()=>y(0),t.onclick=e=>{let t=S(e);t&&(_||t===1)&&x(t-1)},document.documentElement.onpointerleave=()=>m=[0,0],window.onpointerup=e=>{e.pointerType===`touch`&&(m=[0,0])};function C(){let e=r.getContext(`webgl`,{alpha:!0,premultipliedAlpha:!0,antialias:!1});if(!e)throw Error(`WebGL unavailable`);let i=e.createProgram();for(let[t,n]of[[`attribute vec2 uv;
uniform vec2 look;
varying vec2 pos;
void main(){
 pos=uv*vec2(1536.,1024.);
 vec2 xy=uv*2.-1.;
 float chair=(1.-smoothstep(.22,.36,length((uv-vec2(.30,.70))*vec2(1.25,.9))));
 float depth=.30-.72*uv.y-.36*chair+.10*sin(uv.x*3.14);
 vec2 offset=look*vec2(.085,.10)*depth;
 float w=1.+dot(xy,look*vec2(.029,.018));
 gl_Position=vec4((xy+offset)*vec2(.94,-.94),0.,w);
}
`,e.VERTEX_SHADER],[`precision highp float;
varying vec2 pos;
uniform sampler2D art;
uniform float time,night,code,terrain,jewel,steam,pick,brew;
float spot(vec2 p, float x,float y,float a,float b){
 vec2 d=(p-vec2(x,y))/vec2(a,b);return exp(-dot(d,d));
}
float gate(float x,float a,float b){return smoothstep(a-2.,a+2.,x)*(1.-smoothstep(b-2.,b+2.,x));}
float band(float v,float s){return exp(-abs(v)*s);}
void main(){
 vec2 p=pos,uv=p/vec2(1536.,1024.);
 float x=p.x,y=p.y,t=time;
 vec4 tex=texture2D(art,uv);
 vec3 rgb=tex.rgb;
 float cx=x+.045*(y-110.)-400.,cy=y-107.-cx*.078;
 float tx=x+.066*(y-143.)-804.,ty=y-145.-tx*.145;
 float l=gate(cx,0.,378.)*gate(cy,0.,211.);
 float r=gate(tx,0.,353.)*gate(ty,0.,218.);
 float screens=max(l,r);
 float glass=spot(p,1220.,450.,119.,106.)*1.8;
 float bulb=spot(p,1204.,163.,76.,27.);
 float led=spot(p,961.,499.,50.,15.);
 float lamp=smoothstep(.16,.94,night);
 float light=spot(p,1080.,425.,458.,314.);
 float top=1.-smoothstep(458.+.167*x,510.+.167*x,y);
 float rim=clamp(tex.a-texture2D(art,uv-vec2(.002,.002)).a,0.,1.);
 vec3 cold=vec3(.05,.63,.79);
 vec3 warm=vec3(1.,.49,.10);
 vec3 shade=vec3(.11,.14,.21)+vec3(.10,.26,.29)*spot(p,508.,336.,450.,230.);
 shade+=vec3(1.15,.62,.21)*light*top+vec3(.42,.15,.025)*spot(p,1370.,290.,140.,350.);
 shade+=vec3(.64,.26,.04)*spot(p,720.,467.,240.,92.);
 vec3 dark=rgb*shade+rim*mix(cold,warm,smoothstep(400.,1040.,x))*.36;
 dark+=rgb*vec3(.12,.24,.25)*spot(p,325.,585.,192.,280.);
 dark+=cold*spot(p,344.,422.,210.,46.)*.27+warm*spot(p,716.,649.,140.,30.)*.44;
 dark+=vec3(.3,.18,.63)*spot(p,1223.,537.,147.,86.);
 dark=mix(dark,rgb*vec3(.92,1.24,1.24),screens);
 dark=mix(dark,rgb*vec3(1.04,.98,1.24),clamp(glass,0.,1.));
 dark+=warm*(bulb*1.25+led*.36);
 rgb=mix(rgb,dark,night);
 if(l>0. && cx>98. && cy>24. && cy<198.){
  float row=mod(cy-24.+t*22.,174.)+24.;
  vec3 moving=texture2D(art,uv+vec2(-.045,1.)*(row-cy)/vec2(1536.,1024.)).rgb;
  rgb=mix(rgb,moving*vec3(.98,1.23,1.26),code);
  rgb+=cold*code*.36*band(cy-133.,.15);
 }
 if(r>0.){
  vec2 q=vec2(tx/353.,ty/218.);
  float h=q.y-.5+.14*sin(q.x*5.+t)+.09*sin(q.x*8.-t*.8);
  vec3 waves=mix(vec3(.05,.026,.18),vec3(.35,.18,.83),exp(-abs(h)*4.));
  for(int i=0;i<13;i++){
    float j=float(i)*.077;
    float z=h+.29*(j-.5)*cos(q.x*4.+t*.45)+.035*sin(q.x*9.+j*3.+t);
    waves+=mix(vec3(.15,.57,1.),vec3(1.,.42,.45),j)*band(z,135.)*.83;
  }
  rgb=mix(rgb,waves,r*terrain);
  rgb+=vec3(.14,.34,.29)*r*(1.-terrain)*band(q.x-mod(t*.2,1.5)+.25,14.)*rgb.g;
 }
 float g=min(1.,glass)*smoothstep(.04,.26,tex.b-tex.g+.10)*smoothstep(332.,368.,y)*(1.-smoothstep(523.,551.,y))*smoothstep(1102.,1146.,x)*(1.-smoothstep(1300.,1331.,x));
 vec3 hue=.5+.5*cos(vec3(.1,2.,4.)+t*1.7+(x+y)*.015);
 rgb=mix(rgb,rgb*(.55+hue*.87)+.12*hue,jewel*g);
 rgb+=g*(.13+.24*jewel)*pow(max(0.,cos((x-y)*.031-t*1.3)),22.);
 float s=0.;
 if(y>296. && y<492. && x>888. && x<1030.){
  float u=(492.-y)/196.;
  for(int i=0;i<3;i++){
    float f=float(i);
    float v=x-946.-f*17.-(6.+u*14.)*sin(u*10.-t*2.+f*1.8)-u*7.;
    s+=band(v, .21-u*.15)*sin(3.14*u)*(.31+.16*sin(t*3.-u*8.+f));
  }
 }
 vec3 glow=warm*lamp*(spot(p,1202.,176.,119.,85.)*.56+light*.105*top);
 glow+=vec3(.20,.11,.53)*glass*(.25*night+.35*jewel);
 float shaft=spot(p,1095.,292.,126.,165.)*smoothstep(167.,219.,y);
 glow+=warm*lamp*shaft*.12;
 vec2 focus=pick==1.?vec2(1200.,155.):pick==2.?vec2(580.,221.):pick==3.?vec2(966.,275.):pick==4.?vec2(1220.,438.):vec2(970.,533.);
 if(pick>0.)glow+=vec3(.11,.15,.19)*spot(p,focus.x,focus.y,118.,96.);
 float smoke=s*steam*(.64+.35*night);
 rgb+=glow+smoke*(1.-rgb);
 vec2 floorP=vec2(x,y-.17*(x-1090.));
 float floorLight=spot(floorP,1110.,871.,245.,62.);
 vec3 shine=warm*.32*floorLight*night;
 shine+=warm*.24*spot(floorP,1160.,924.,229.,32.)*night;
 shine+=floorLight*pow(.5+.5*cos(floorP.y*.108+.44*sin(x*.023+t*.45)),9.)*mix(hue,vec3(.42,.27,.92),.34)*(.22+.27*night+.15*jewel);
 vec3 add=(glow+shine)*smoothstep(0.,.15,min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y)))+smoke;
 float alpha=clamp(max(add.r,max(add.g,add.b)),0.,1.);
 gl_FragColor=vec4(mix(add,rgb,tex.a),mix(alpha,1.,tex.a));
}
`,e.FRAGMENT_SHADER]]){let r=e.createShader(n);if(e.shaderSource(r,t),e.compileShader(r),!e.getShaderParameter(r,e.COMPILE_STATUS))throw Error(e.getShaderInfoLog(r));e.attachShader(i,r)}if(e.linkProgram(i),!e.getProgramParameter(i,e.LINK_STATUS))throw Error(e.getProgramInfoLog(i));e.useProgram(i);let o=[];for(let e=0;e<72;e++)for(let t=0;t<48;t++)for(let[n,r]of[[0,0],[1,0],[1,1],[1,1],[0,1],[0,0]])o.push((e+n)/72,(t+r)/48);e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array(o),e.STATIC_DRAW);let s=e.getAttribLocation(i,`uv`);e.enableVertexAttribArray(s),e.vertexAttribPointer(s,2,e.FLOAT,!1,0,0);let c=e.TEXTURE_2D;e.bindTexture(c,e.createTexture()),e.texImage2D(c,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,n),e.texParameteri(c,e.TEXTURE_MIN_FILTER,e.LINEAR);for(let t of[e.TEXTURE_WRAP_S,e.TEXTURE_WRAP_T])e.texParameteri(c,t,e.CLAMP_TO_EDGE);let l=Object.fromEntries([...p,`look`,`pick`,`time`].map(t=>[t,e.getUniformLocation(i,t)])),u=()=>{r.width=Math.round(Math.min(1752,r.clientWidth*devicePixelRatio)),r.height=Math.round(r.width/1.5),e.viewport(0,0,r.width,r.height)};u();let v=new ResizeObserver(u);v.observe(r);let y=0,b=0;r.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),S.disconnect(),v.disconnect(),x=!1,_=!1,n.hidden=!1},{once:!0}),r.addEventListener(`webglcontextrestored`,()=>{w()},{once:!0});let x=!0,S=new IntersectionObserver(([e])=>{!x&&e.isIntersecting&&requestAnimationFrame(C),x=e.isIntersecting});S.observe(t);function C(t){if(!x||e.isContextLost())return;let r=Math.min(.065,(t-y)/1e3);r<.014||(y=t,(!a.matches||d.slice(1).some(Boolean))&&(b+=r),h=h.map((e,t)=>a.matches?0:e+(m[t]-e)*(1-Math.exp(-7*r))),e.uniform2fv(l.look,h),e.uniform1f(l.pick,g),e.uniform1f(l.time,b),p.forEach((t,n)=>{let i=r/(n?.36:1.05),o=f[n]=a.matches?d[n]:f[n]+Math.max(-i,Math.min(i,d[n]-f[n]));e.uniform1f(l[t],o*o*(3-2*o))}),e.clear(e.COLOR_BUFFER_BIT),e.drawArrays(e.TRIANGLES,0,o.length/2),n.hidden=!0,_=!0),requestAnimationFrame(C)}C(performance.now())}function w(){try{C()}catch(e){console.warn(e),v.slice(1).forEach(e=>e.hidden=!0),i.textContent=o?`静态预览 · WebGL 不可用`:`Static preview · WebGL unavailable`}}n.complete?w():n.addEventListener(`load`,w,{once:!0});