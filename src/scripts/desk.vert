attribute vec2 uv;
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
