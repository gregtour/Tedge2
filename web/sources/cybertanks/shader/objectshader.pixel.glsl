#ifdef GL_ES
precision highp float;
#endif
uniform sampler2D uSampler;
uniform vec4 uColor;
uniform vec4 uLight1;
uniform float uAmbientLight;
varying vec2 vTexCoord;
void main(void)
{
  gl_FragColor = uColor * texture2D(uSampler, 0.02 * vTexCoord); // * vec4(lightness * vec3(uColor), uColor[3]);
}