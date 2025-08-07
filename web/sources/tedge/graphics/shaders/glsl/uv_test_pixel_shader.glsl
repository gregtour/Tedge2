#ifdef GL_ES
precision highp float;
#endif
uniform sampler2D uSampler;
uniform vec4 uColor;
varying vec2 vTexCoord;
void main(void)
{
  gl_FragColor = vec4(vTexCoord, 0.5, 1.0);
}
