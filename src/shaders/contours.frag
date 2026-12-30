precision highp float;
uniform vec2 u_resolution, u_mouse;
uniform float u_time;
void main() {
  vec2 p = (gl_FragCoord.xy - .5 * u_resolution) / u_resolution.y;
  vec2 delta = (gl_FragCoord.xy - u_mouse * u_resolution) / u_resolution.y;
  float t = u_time * .27;
  float h = sin(4.*p.x+t+sin(5.*p.y)) + cos(6.*p.y-t+sin(3.*p.x));
  h += .32*cos(9.*p.x-7.*p.y+t) + 1.8*exp(-16.*dot(delta,delta));
  float z = 7.*h;
  float minor = 1.-smoothstep(.014,.065,abs(fract(z+.5)-.5));
  float major = 1.-smoothstep(.006,.023,abs(fract(z*.2+.5)-.5));
  vec3 base = mix(vec3(.025,.07,.14),vec3(.04,.36,.39),smoothstep(-2.,3.,h));
  vec3 color = mix(base,vec3(.38,.95,.9),minor*.58);
  gl_FragColor = vec4(mix(color,vec3(1.,.83,.52),major),1.);
}
