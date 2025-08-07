attribute vec3 aVertex;
uniform mat4 uPMatrix;
uniform mat4 uVMatrix;
uniform mat4 uWMatrix;
void main(void)
{
  gl_PointSize = 5.0;
  gl_Position = uPMatrix * uVMatrix * uWMatrix * vec4(aVertex, 1.0);
}
