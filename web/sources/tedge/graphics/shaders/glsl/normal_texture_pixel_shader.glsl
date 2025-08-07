#ifdef GL_ES
precision highp float;
#endif
uniform sampler2D uSampler;
uniform vec4 uColor;
uniform vec4 uLight1;
uniform float uAmbientLight;
varying vec2 vTexCoord;
varying vec3 vNormal;
void main(void)
{
  float lightness = uAmbientLight + uLight1[3] * clamp(0.2 + 0.9 * dot(vNormal, vec3(uLight1)), 0.0, 1.0);
  gl_FragColor = texture2D(uSampler, 1.0 * vTexCoord) * vec4(lightness * vec3(uColor), uColor[3]);
}
