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
  vec4 world_pos = uWMatrix * vec4(aVertex, 1.0);
  vNormal = mat3(uWMatrix) * aNormal;
  vTexCoord = aTexCoord;
  gl_Position = uPMatrix * uVMatrix * world_pos;
}
