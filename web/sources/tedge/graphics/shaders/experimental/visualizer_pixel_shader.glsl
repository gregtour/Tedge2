#ifdef GL_ES
precision highp float;
#endif
uniform sampler2D uSampler;
uniform vec4 uColor;
uniform float uTime;
varying vec2 vTexCoord;
void main(void)
{
  vec4 colorRotate = 0.5 * vec4(sin(uTime), cos(uTime), sin(uTime+1.0), 1.0) + vec4(0.5, 0.5, 0.5, 0.5);
  gl_FragColor = texture2D(uSampler, 1.0 * vTexCoord) * uColor * colorRotate;
}
