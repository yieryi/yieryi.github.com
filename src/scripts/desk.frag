precision highp float;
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
