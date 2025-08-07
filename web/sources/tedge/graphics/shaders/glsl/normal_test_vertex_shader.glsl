attribute vec3 aVertex;
attribute vec3 aNormal;
uniform mat4 uPMatrix;
uniform mat4 uVMatrix;
uniform mat4 uWMatrix;
varying vec3 vNormal;
void main(void)
{
  gl_PointSize = 5.0;
  gl_Position = uPMatrix * uVMatrix * uWMatrix * vec4(aVertex, 1.0);
  vNormal = normalize(mat3(uWMatrix) * aNormal);
}
