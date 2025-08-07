#ifdef GL_ES
precision highp float;
#endif
uniform vec4 uColor;
varying vec3 vNormal;
void main(void)
{
  gl_FragColor = vec4(abs(normalize(vNormal)), 1.0);
}
