#ifdef GL_ES
precision highp float;
#endif
uniform sampler2D uSampler;
uniform vec4 uColor;
void main(void)
{
  gl_FragColor = uColor;
}
