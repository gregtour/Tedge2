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

  vNormal = normalize(vec3(uWMatrix * vec4(aNormal, 0.0)));

  vec3 up = vec3(0.0, 1.0, 0.0);
  vec3 side = normalize(cross(vNormal, up));
  vTexCoord = ((vNormal[1] * vNormal[1]) > 0.2) ?
    vec2(world_pos[0], world_pos[2]) :
    vec2(dot(vec3(world_pos), side), dot(vec3(world_pos), up));
//    0.01 * vec2(vNormal[2] * world_pos[0] - vNormal[0] * world_pos[2], world_pos[1]);
  gl_Position = uPMatrix * uVMatrix * world_pos;
}