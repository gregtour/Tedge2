attribute vec3 aVertex;
attribute vec2 aTexCoord;
uniform mat4 uPMatrix;
uniform mat4 uVMatrix;
uniform mat4 uWMatrix;
uniform float uTime;
varying vec2 vTexCoord;
void main(void)
{
  gl_Position = uPMatrix * uVMatrix * uWMatrix * vec4(aVertex, 1.0);
  vTexCoord = aTexCoord + 0.5 * vec2(sin(uTime), cos(uTime));
}
