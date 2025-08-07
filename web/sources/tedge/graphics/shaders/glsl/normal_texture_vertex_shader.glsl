attribute vec3 aVertex;
attribute vec3 aNormal;
attribute vec2 aTexCoord;
uniform mat4 uPMatrix;
uniform mat4 uVMatrix;
uniform mat4 uWMatrix;
varying vec2 vTexCoord;
varying vec3 vNormal;
void main(void)
{
  gl_Position = uPMatrix * uVMatrix * uWMatrix * vec4(aVertex, 1.0);
  vNormal = normalize(vec3(uWMatrix * vec4(aNormal, 0.0)));
  vTexCoord = aTexCoord;
}
