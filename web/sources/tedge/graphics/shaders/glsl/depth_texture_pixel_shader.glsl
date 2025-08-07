#ifdef GL_ES
precision highp float;
#endif
uniform sampler2D uSampler;
uniform vec4 uColor;
varying vec2 vTexCoord;
void main(void)
{
  float d = 1.0 - texture2D(uSampler, 1.0 * vTexCoord).r;
  gl_FragColor = vec4(5.0 * d, 7.0 * d, 10.0 * d, 1.0);
}
