attribute vec3 aVertex;
attribute vec3 aNormal;
uniform mat4 uPMatrix;
uniform mat4 uVMatrix;
uniform mat4 uWMatrix;
uniform vec4 uLight1;
varying vec3 vNormal;
varying float vSpecular;
void main(void)
{
  gl_Position = uPMatrix * uVMatrix * uWMatrix * vec4(aVertex, 1.0);
  vNormal = normalize(vec3(uVMatrix * uWMatrix * vec4(aNormal, 0.0)));
  vSpecular = dot(uVMatrix * vec4(vNormal, 0.0), uVMatrix * vec4(uLight1.xyz, 0.0));
}
