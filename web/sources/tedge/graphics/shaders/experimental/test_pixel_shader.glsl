#ifdef GL_ES
precision highp float;
#endif
uniform vec4 uColor;
uniform vec4 uLight1;
uniform float uAmbientLight;
varying vec3 vNormal;
varying float vSpecular;
void main(void)
{
  float lightness = uAmbientLight + uLight1[3] * clamp(0.8 * dot(vNormal, vec3(uLight1) + 0.3), 0.0, 1.0);
  lightness += clamp(vSpecular*vSpecular, 0.0, 1.0);
  gl_FragColor = vec4(vNormal, 1.0); //vec4(clamp(lightness, 0.0, 1.0) * vec3(uColor), uColor[3]);
}
