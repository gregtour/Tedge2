#ifdef GL_ES
precision highp float;
#endif
uniform vec4 uColor;
uniform vec4 uLight1;
uniform float uAmbientLight;
varying vec3 vNormal;
void main(void)
{
  float lightness = uAmbientLight + uLight1[3] * clamp(0.8 * dot(vNormal, vec3(uLight1) + 0.3), 0.0, 1.0);
  gl_FragColor = vec4(lightness * vec3(uColor), uColor[3]);
}
