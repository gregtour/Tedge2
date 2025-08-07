attribute vec3 aVertex;
attribute vec3 aNormal;
//attribute vec2 aTexCoord;
uniform mat4 uPMatrix;
uniform mat4 uVMatrix;
uniform mat4 uWMatrix;
varying vec2 vTexCoord;
varying vec3 vNormal;
void main(void)
{
  vNormal = normalize(vec3(uWMatrix * vec4(aNormal, 0.0)));
  vec4 world_pos = uWMatrix * vec4(aVertex, 1.0);
  vTexCoord = abs(vNormal[1]) > 0.2 ?
    0.01 * vec2(world_pos[0], world_pos[2]) :
    0.01 * vec2(vNormal[2] * world_pos[0] - vNormal[0] * world_pos[2], world_pos[1]);

     //abs(vNormal[0]) > abs(vNormal[2]) ?
     //0.01 * vec2(world_pos[2], world_pos[1]) :
     //0.01 * vec2(world_pos[0], world_pos[1]);
  //vTexCoord = 0.01 * vec2(
  //  abs(vNormal[2]) * world_pos[0] + abs(vNormal[0]) * world_pos[1] + abs(vNormal[1]) * world_pos[2],
  //  -abs(vNormal[1]) * world_pos[0] - abs(vNormal[2]) * world_pos[1] - abs(vNormal[0]) * world_pos[2]
  //  );
  gl_Position = uPMatrix * uVMatrix * world_pos;
}
