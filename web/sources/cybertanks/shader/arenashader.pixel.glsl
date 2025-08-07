#ifdef GL_ES
precision highp float;
#endif
uniform sampler2D uSampler;
uniform vec4 uColor;
uniform vec4 uLight1;
uniform float uPulse;
varying vec2 vTexCoord;

void main(void)
{
  vec4 color = texture2D(uSampler, vTexCoord) + 
               uPulse * texture2D(uSampler, 10.0 * vTexCoord);
  gl_FragColor = uColor * clamp(color, 0.0, 1.0);
}
