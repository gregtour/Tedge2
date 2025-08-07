// Team Duck Game Engine v2.0
// Copyright (C) 2025
// 

var $Logger;
var $Event;
var $Cache;
var $Noise;
var $Input;
var $Net;
var $Audio;
var $3D;
var $Collision;
var $Physics;
var DEFAULT = undefined;
class GameLogger 
{
constructor()
{
  $Logger = this;
 }
alert(text)
{
 console.error("Alert: " + text);
 alert(text);
 }
info(text)
{
 $Logger.log(text);
}
log(text) 
{
 console.log(text);
 }
warn(text) 
{
 console.warn(text);
 }
error(text)
{
 console.error(text);
 }
}
new GameLogger();
class SignalNoise
{
constructor()
{
  $Noise = this;
 $Noise.mask = 0x7FFFFFFF;
 $Noise.primes = [3285823, 1082801, 35053];
 $Noise.coprimes = [8209897, 190918681, 413434303];
 $Noise.setSeed(0);
}
setSeed(seed)
{
 $Noise.index = 1;
 $Noise.seed = (seed || 0) & $Noise.mask;
 $Noise.accumulator = $Noise.coprimes[2];
}
randbits()
{
 let result = (
  $Noise.index * $Noise.coprimes[1] + 
  $Noise.accumulator * $Noise.primes[1] +
  $Noise.seed * $Noise.primes[2]
 ) & $Noise.mask;
 $Noise.index += 1;
 $Noise.accumulator = result;
 return result;
}
random(optScale)
{
 let scale = optScale || 1.0;
 let result = $Noise.randbits();
 result = scale * (result % $Noise.primes[0]) / $Noise.primes[0];
 return result;
}
randint(a, b)
{
 let diff = (b-a+1);
 let result = (a + $Noise.random(diff)) | 0;
 return result;
}
perlinSampler(n, m, s)
{
 let vectors = [];
 for (let i = 0; i <= m; i++) 
 {
  for (let j = 0; j <= n; j++) 
  {
   let gridVec = v3newXYZ(
    $Noise.randint(-500, 500) + 0.5, 
    $Noise.randint(-500, 500) + 0.5,
    $Noise.randint(-500, 500) + 0.5
   );
   v3norm(gridVec);
   vectors.push(gridVec);
  }
 }
 let products = [];
 for (let i = 0; i < m; i++)
 {
  for (let j = 0; j < n; j++)
  {
   let localvec = vectors[i * n + j];
   let hneighbor = vectors[i * n + j + 1];
   let vneighbor = vectors[i * n + j + n];
   let product = 0.5 * (v3dot(localvec, hneighbor) * v3dot(localvec, vneighbor)) + 0.5;
   products.push(product);
  }
 }
 vectors = null;
 return function (x, y) {
  while (x < 0) x += n;
  while (y < 0) y += m;
  let x0 = x | 0;
  let y0 = y | 0;
  let dx = (x - x0); let idx = 1.0 - dx;
  let dy = (y - y0); let idy = 1.0 - dy;
  x0 = x0 % n;
  y0 = y0 % m;
  let x1 = (x0 + 1) % n;
  let y1 = (y0 + 1) % m;
  let p1 = products[y0 * n + x0];
  let p2 = products[y0 * n + x1];
  let p3 = products[y1 * n + x0];
  let p4 = products[y1 * n + x1];
  return s * (p1 * idx * idy + p2 * dx * idy + p3 * idx * dy + p4 * dx * dy);
 }
}
}
new SignalNoise();
class StreamingAsset
{
constructor(name)
{
 this.name = name || this.constructor.name;
 this.isReady = false;
}
ready()
{
 if (!this.isReady)
 {
  this.isReady = true;
 }
}
getProgress()
{
 return (this.isReady ? 1.0 : 0.0);
}
}
class Scene
{
constructor(name)
{
 this.name = name || this.constructor.name;
 this.isReady = false;
 this.loadingAssets = [];
 this.loadedAssets = [];
 this.sceneCamera = null;
 this.simRoot = new SceneNode("SceneRoot", this);
 this.worldRoot = new SceneNode("WorldRoot");
 this.blendRoot = new SceneNode("BlendRoot");
 this.uxRoot = new SceneNode("UIRoot");
 this.simRoot.addChild(this.worldRoot);
 this.simRoot.addChild(this.blendRoot);
 this.simRoot.addChild(this.uxRoot);
 this.persistent = false;
 this.loadingProgress = 0.0;
 this.loadingQueue = [];
 this.loadingCurrent = null;
 this.loadedCount = 0;
 }
walk(iterator, acc)
{
 let stack = [this.simRoot];
 while (stack.length > 0)
 {
  let node = stack.shift();
  acc = iterator(node, acc);
  if (node.sceneChildren && node.sceneChildren.length > 0)
  {
   stack = stack.concat(node.sceneChildren);
  }
 }
 return acc;
}
draw() 
{
 if (this.sceneCamera) 
 {
  m4setM4($3D.cameraViewMatrix, this.sceneCamera.getMatrix());
 }
 else
 {
  m4setI($3D.cameraViewMatrix);
 }
 $3D.setOrthoRendering(false);
 $3D.setDepthMask(true);
 $3D.setDepthTest(true);
 $3D.setBlendFunc(false);
 this.worldRoot.draw();
 $3D.setDepthMask(false);
 $3D.setBlendFunc(true);
 this.blendRoot.draw();
 $3D.setOrthoRendering(true);
 $3D.setDepthTest(false);
 m4setI($3D.cameraViewMatrix);
 this.uxRoot.draw();
}
update(dt) 
{
 this.simRoot.update(dt);
}
asset(loadableAsset)
{
 this.loadingAssets.push(loadableAsset);
 return loadableAsset;
}
load()
{
 this.loadingQueue = this.walk(function (child, queue) {
  if (child && child.load) 
  {
   queue.push(child);
  }
  return queue;
 }, []);
}
_loadNext()
{
 if (this.loadingQueue.length > 0)
 {
  this.loadingCurrent = this.loadingQueue.shift();
  $Logger.info("Loading child: " + this.loadingCurrent.name);
  this.loadingCurrent.load();
 }
 else
 {
  this.loadingCurrent = null;
 }
}
_loadNextReady()
{
 for (let i = 0; i < this.loadingAssets.length; i++)
 {
  let asset = this.loadingAssets[i];
  if (asset)
  {
   if (asset.isReady)
   {
    this.loadingAssets.splice(i--, 1);
    this.loadedAssets.push(asset);
   }
   else
   {
    return false;
   }
  }
 }
 return true;
}
loadTick()
{
 let maxSteps = 5;
 while (this._loadNextReady() && maxSteps--)
 {
  this._loadNext();
  if (this.loadingCurrent) {
   this.loadedCount++;
  } else {
   break;
  }
 }
 if (this.loadingQueue.length === 0 && this.loadingAssets.length === 0)
 {
  this.isReady = true;
 }
 this.loadingProgress = this.loadedCount / (this.loadedCount + this.loadingQueue.length + 0.01);
}
unload()
{
 if (!this.persistent) 
 {
  $Logger.info("Unloading scene: " + this.name);
  this.simRoot.unload();
  this.simRoot = null;
 }
}
getProgress()
{
 return this.loadingProgress;
}
start()
{
 $Logger.info("Starting scene " + this.name);
}
}
class SceneNode 
{
constructor(name, scene)
{
 this.name = name || this.constructor.name;
 this.scene = scene || null;
 this.sceneParent = null;
 this.sceneChildren = [];
 this.mesh = null;
 this.shader = null;
 this.texture = null;
 this.visible = true;
 this.pos = v3newXYZ(0.0, 0.0, 0.0);
 this.rot = quatNew();
 this.scale = v3newXYZ(1.0, 1.0, 1.0);
 this.origin = v3newXYZ(0.0, 0.0, 0.0);
 this.vel = v3newXYZ(0.0, 0.0, 0.0);
 this.mat4 = m4new();
 this.color = v4newRGBA(1.0, 1.0, 1.0, 1.0);
   this.absolute = true;
}
set relative(b) 
{
 this.absolute = !b;
}
clone()
{
 $Logger.warn("Clone method is unstable.");
 let clone = new this.constructor(this.name + " clone");
 clone.mesh = this.mesh;
 clone.shader = this.shader;
 clone.texture = this.texture;
 this.sceneParent.addChild(clone);
 v3setV(clone.pos, this.pos);
 v3setV(clone.origin, this.origin);
 v3setV(clone.vel, this.vel);
 quatSetQ(clone.rot, this.rot);
 v3setV(clone.scale, this.scale);
 m4setM4(clone.mat4, this.mat4);
 v4setV(clone.color, this.color);
 return clone;
}
unload()
{
  this.sceneParent = null;
 this.unloadChildren();
 this.sceneChildren = null;
}
unloadChildren()
{
 if (this.sceneChildren && this.sceneChildren.length > 0) {
  for (let child of this.sceneChildren)
  {
   child.unload();
  }
 }
}
add(c) { this.addChild(c); }
addChild(child) 
{
 this.sceneChildren.push(child);
  child.sceneParent = this;
 child.scene = this.scene;
  if (child.onAdd) 
 {
  child.onAdd();
 }
 let _this = this;
 child.walk(function (subnode) {
  subnode.scene = _this.scene;
 });
}
walk(iterator, acc, ignoreSelf)
{
 if (!ignoreSelf) {
  acc = iterator(this, acc);
 }
 if (this.sceneChildren && this.sceneChildren.length > 0)
 {
  for (let child of this.sceneChildren)
  {
   acc = child.walk(iterator, acc);
  }
 }
 return acc;
}
getMatrix() 
{
 return (this.mat4);
}
update(dt) 
{
 m4setWorld(this.mat4, this.pos, this.rot, this.scale, this.origin);
 if (!this.absolute && this.sceneParent) 
 {
  m4setM4($3D.temp.mat4, this.mat4);
  m4eqMultiply(this.mat4, this.sceneParent.getMatrix(), $3D.temp.mat4);
 }
 this.updateChildren(dt);
}
updateChildren(dt)
{
 for (let child of this.sceneChildren)
 {
  child.update(dt);
 }
}
draw()
{
 if (this.visible && this.mesh && this.shader)
 {
    if (this.shader.uniforms.color)
  {
   v4setV(this.shader.uniforms.color.value, this.color);
  }
  this.mesh.draw(this.mat4, this.shader, this.texture);
 }
 this.drawChildren();
}
drawChildren()
{
 for (let child of this.sceneChildren)
 {
  child.draw();
 }
}
}
class RectNode extends SceneNode
{
constructor(name)
{
 super(name);
 this.zOrder = NaN;
 this.shader = Shader.create(Shader);
 this.mesh = MeshPrimitives.create(MeshPrimitives.QUAD);
 this.x = 0.0;
 this.y = 0.0;
}
setColor(c)
{
 v4setRGBA(this.color, c[0], c[1], c[2], c[3] || 1.0);
}
setSize(x, y, w, h, z)
{
 this.x = x;
 this.y = y;
 this.w = w;
 this.h = h;
 this.zOrder = z || this.zOrder || 0.0;
 v3setXYZ(this.pos, x + (w - $3D.screenWidth)/2.0, - (y + (h - $3D.screenHeight)/2.0), this.zOrder);
 v3setXYZ(this.scale, w/2.0, h/2.0, 1.0);
 this.update(0);
}
}
class GameCanvas3D 
{
getCurTime()
{
 return (new Date().getTime());
}
constructor(optCanvasName, optRootElement, optLoadingSceneConstructor) 
{
  $3D = this;
   $3D.TO_DEG = 180.0/Math.PI;
 $3D.TO_RAD = Math.PI/180.0;
 $3D.IDENTITY =
 {
  origin: v3newXYZ(0.0, 0.0, 0.0),
  scale: v3newXYZ(1.0, 1.0, 1.0),
  rotation: quatNewWXYZ(0.0, 0.0, 0.0, 1.0),
  color: v4newRGBA(1.0, 1.0, 1.0, 1.0),
  mat4: m4new()
 };
 $3D.temp =
 {
  vec3: v3new(),
  vec4: v4new(),
  quat: quatNew(),
  mat3: m3new(),
  mat3b: m3new(),
  mat4: m4new(),
  mat4b: m4new()
 };
  $3D.fullscreenRequested = false;
 $3D.fullscreenEnabled = false;
  $3D.activeTexture = null;
 $3D.activeShader = null;
  $3D.gl = null;
 $3D.canvas = null;
 $3D.canvasName = optCanvasName || "game";
 $3D.rootElement = optRootElement || document;
 $3D.perspectiveMatrix = m4new();
 $3D.orthogonalMatrix = m4new();
 $3D.preferredPMatrix = $3D.perspectiveMatrix;
 $3D.screenWidth = 800|0;
 $3D.screenHeight = 600|0;
 $3D.aspectRatio = 1.33333;
 $3D.viewAngle = 55.0 * $3D.TO_RAD;
 $3D.nearDist = 0.3;
 $3D.farDist = 400.0;
 $3D.cameraViewMatrix = m4new();
 $3D.worldMatrix = m4new();
 $3D.ext = {};
  $3D.canvas2dName = "2D";
 $3D.canvas2dSize = 1024;  $3D.canvas2d = null;
 $3D.context2d = null;
  $3D.minFramerate = 20;
 $3D.maxFramerate = 100;
 $3D.defaultFramerate = 30;
 $3D.minDeltaTime = 1.000 / $3D.maxFramerate;
 $3D.maxDeltaTime = 1.000 / $3D.minFramerate;
 $3D.defaultInterval = 1000.0 / $3D.defaultFramerate;
 $3D.curTimestep = $3D.getCurTime();
 $3D.prevTimestep = $3D.curTimestep;
 $3D.onFrameEnd = [];
  const DEFAULT_FRAMERATE = 30;
 let polyfillRequestAnimationFrame = (
  window.requestAnimationFrame ||
  window.webkitRequestAnimationFrame ||
  window.mozRequestAnimationFrame ||
  window.oRequestAnimationFrame ||
  window.msRequestAnimationFrame ||
  function( callback, element) 
  {
   window.setTimeout(function () {
    callback();
    $3D.gl.flush();
   }, $3D.defaultInterval);
  });
  $3D.requestFrame = function (callback) 
 {
  polyfillRequestAnimationFrame(callback, $3D.canvas);
 }
 $3D.init();
 $3D.loadExtensions();
    const _loadingSceneConstructor = optLoadingSceneConstructor || LoadingScene;
 $3D.loader = new _loadingSceneConstructor();
 $3D.setSceneImmediate($3D.loader);
 }
resize() 
{
  $3D.canvas = $3D.rootElement.getElementById($3D.canvasName);
  $3D.screenWidth = window.innerWidth;
 $3D.screenHeight = window.innerHeight;
  $3D.canvas.width = $3D.screenWidth;
 $3D.canvas.height = $3D.screenHeight;
  $3D.gl.viewportWidth = $3D.screenWidth;
 $3D.gl.viewportHeight = $3D.screenHeight;
  $3D.gl.viewport(0, 0, $3D.screenWidth, $3D.screenHeight);
 $3D.aspectRatio = $3D.screenWidth / $3D.screenHeight;
 m4setPerspective($3D.perspectiveMatrix,
  $3D.viewAngle, 
  $3D.aspectRatio, 
  $3D.nearDist, 
  $3D.farDist);
  m4setOrtho($3D.orthogonalMatrix,
  -0.50 * $3D.screenWidth, 0.5 * $3D.screenWidth,
  -0.50 * $3D.screenHeight, 0.5 * $3D.screenHeight,
  -10.0, 100.0);
   $Event.dispatch("RESIZE");
}
init() 
{
  $3D.canvas = $3D.rootElement.getElementById($3D.canvasName);
 $3D.canvas.oncontextmenu = function () { return false; }
   try {
  $3D.gl = $3D.canvas.getContext("webgl") ||
   $3D.canvas.getContext("experimental-webgl") ||
   $3D.canvas.getContext("webkit-3d") ||
   $3D.canvas.getContext("moz-webgl");
 } catch (e) {}
 if (!$3D.gl)
 {
  $Logger.alert("Sorry, WebGL is not supported on your device.");
 }
   try {
  $3D.canvas2d = document.getElementById($3D.canvas2dName);
  $3D.canvas2d.width = $3D.canvas2dSize;
  $3D.canvas2d.height = $3D.canvas2dSize;
  $3D.context2d = $3D.canvas2d.getContext("2d", {alpha: false});
 } catch (e) {}
  if (!$3D.context2d)
 {
  $Logger.alert("Could not bind 2D context.");
 }
   $3D.resize();
 $3D.initRenderState();
  window.addEventListener('resize', $3D.resize);
 $3D.initModules();
}
initModules()
{
 new GameInput();
 new GameAudio();
}
loadExtensions()
{
  let optExtensions = [
  "ANGLE_instanced_arrays",
  "WEBGL_depth_texture"
 ];
 for (let extName of optExtensions) 
 {
  let ext = $3D.gl.getExtension(extName);
  $3D.ext[extName] = ext;
  if (!(!ext)) {
   $Logger.info("Enabled extension: " + extName);
  } else {
   $Logger.warn("Unsupported extension: " + extName);
  }
 }
}
tick() 
{
 let timestep = $3D.getCurTime();
 let deltatime = (timestep - $3D.curTimestep) / 1000.0;
 if (deltatime >= $3D.minDeltaTime) {
  $3D.prevTimestep = $3D.curTimestep;
  $3D.curTimestep = timestep;
  if (deltatime > $3D.maxDeltaTime) {
   deltatime = $3D.maxDeltaTime;
  }
    $3D.gl.bindFramebuffer($3D.gl.FRAMEBUFFER, null);
  $3D.gl.viewport(0, 0, $3D.screenWidth, $3D.screenHeight);
  $3D.gl.clear($3D.gl.COLOR_BUFFER_BIT | $3D.gl.DEPTH_BUFFER_BIT);
  if ($3D.scene) 
  {
   $3D.scene.draw();
   $3D.scene.update(deltatime);
  }
  if ($Input) 
  {
   $Input.tick();
  }
  if ($Net)
  {
   $Net.tick(deltatime);
  }
  while ($3D.onFrameEnd.length > 0) 
  {
   let frameEndCallback = $3D.onFrameEnd.shift();
   frameEndCallback();
  }
 }
}
queueOnFrameEnd(callback)
{
 $3D.onFrameEnd.push(callback);
}
loadScene(nextScene)
{
 $3D.queueOnFrameEnd($3D._loadSceneCallback.bind($3D, nextScene));
}
_loadSceneCallback(nextScene)
{
 $3D.loader.setNextScene(null);
 $3D.setSceneImmediate($3D.loader);
 if (typeof nextScene !== "object") 
 {
  nextScene = new nextScene();
 }
 nextScene.load();
 $3D.loader.setNextScene(nextScene);
}
setSceneImmediate(newScene)
{
 let oldScene = $3D.scene;
 if (newScene === oldScene) 
 {
    return;
 }
 $Logger.info("Immediately switching to scene: " + newScene.name);
  $3D.scene = newScene;
 $3D.scene.start();
 $3D.scene.update(0);
 if (oldScene)
 {
  oldScene.unload();
 }
}
initRenderState()
{
    $3D.gl.clearColor(0.0, 0.0, 0.2, 1.0);
 $3D.gl.depthFunc($3D.gl.LEQUAL);
 $3D.gl.enable($3D.gl.DEPTH_TEST);
 $3D.gl.frontFace($3D.gl.CCW);
 const doubleSidedRendering = false;
 if (doubleSidedRendering) {
  $3D.gl.disable($3D.gl.CULL_FACE);
 } else {
  $3D.gl.cullFace($3D.gl.BACK);
  $3D.gl.enable($3D.gl.CULL_FACE);
 }
}
setOrthoRendering(useOrthogonal)
{
 if (useOrthogonal)
 {
  $3D.preferredPMatrix = $3D.orthogonalMatrix;
 }
 else
 {
  $3D.preferredPMatrix = $3D.perspectiveMatrix;
 }
}
setDepthTest(useDepthTest)
{
 if (useDepthTest)
 {
  $3D.gl.enable($3D.gl.DEPTH_TEST);
 }
 else
 {
  $3D.gl.disable($3D.gl.DEPTH_TEST);
 }
}
setDepthMask(useDepthMask)
{
 if (useDepthMask)
 {
  $3D.gl.depthMask(true);
 }
 else
 {
  $3D.gl.depthMask(false);
 }
}
setBlendFunc(useBlendFunc, optBlendMode, optBlendModeParam)
{
 if (useBlendFunc)
 {
  optBlendMode = optBlendMode || $3D.gl.SRC_ALPHA;
  optBlendModeParam = optBlendModeParam || $3D.gl.ONE_MINUS_SRC_ALPHA;
  $3D.gl.enable($3D.gl.BLEND);
  $3D.gl.blendFunc(optBlendMode, optBlendModeParam);
 }
 else
 {
  $3D.gl.disable($3D.gl.BLEND);
 }
}
}
class Mesh extends StreamingAsset
{
constructor(name, optBufferMode)
{
 super(name);
 this.isBuffered = false;
 this.isGenerated = false;
 this.bufferMode = optBufferMode || $3D.gl.STATIC_DRAW;
 this.geometry = 
 {
  indices: [],
  vertices: [], 
  normals: [], 
  uvs: [],
  colors: [],
  boneIds: [],
  boneWeights: []
 };
 this.buffers = 
 {
  indices: null,
  vertices: null, 
  normals: null, 
  uvs: null,
  colors: null,
  boneIds: null,
  boneWeights: null
 };
 this.indexFormat = $3D.gl.UNSIGNED_SHORT;
 this.vertexFormat = $3D.gl.FLOAT;
 this.normalFormat = $3D.gl.FLOAT;
 this.uvFormat = $3D.gl.FLOAT;
 this.colorFormat = $3D.gl.UNSIGNED_BYTE;
 this.boneIdFormat = $3D.gl.UNSIGNED_BYTE;
 this.boneWeightFormat = $3D.gl.FLOAT;
 this.primitive = $3D.gl.TRIANGLES;
 this.primitiveDimension = 3;
 this.vertexDimension = 3;
 this.normalDimension = 3;
 this.uvDimension = 2;
 this.colorDimension = 4;
 this.boneDimension = 1;
}
validate()
{
 let mesh = this;
 let result = 
 {
  bIsValid: true,
  bHasIndices: false,
  bHasVertices: false,
  bHasNormals: false,
  bHasUVs: false,
  bHasColors: false,
  bHasBoneIds: false,
  bHasBoneWeights: false,
    bIndicesValid: true,
  bVerticesValid: true,
  bNormalsValid: true,
  bUVsValid: true,
  bColorsValid: true,
  bBoneIdsValid: true,
  bBoneWeightsValid: true,
  iNumPrimitives: 0,
  iNumIndices: 0,
  iNumVertices: 0,
  iNumNormals: 0,
  iNumUVs: 0,
  iNumColors: 0,
  iNumBoneIds: 0,
  iNumBoneWeights: 0
 };
 result.bHasIndices = (mesh.geometry.indices && mesh.geometry.indices.length > 0);
 result.bHasVertices = (mesh.geometry.vertices && mesh.geometry.vertices.length > 0);
 result.bHasNormals = (mesh.geometry.normals && mesh.geometry.normals.length > 0);
 result.bHasUVs = (mesh.geometry.uvs && mesh.geometry.uvs.length > 0);
 result.bHasColors = (mesh.geometry.colors && mesh.geometry.colors.length > 0);
 result.bHasBoneIds = (mesh.geometry.boneIds && mesh.geometry.boneIds.length > 0);
 result.bHasBoneWeights = (mesh.geometry.boneWeights && mesh.geometry.boneWeights.length > 0);
  if (result.bHasVertices) 
 {
     result.iNumVertices = (mesh.geometry.vertices.length / mesh.vertexDimension) | 0;
   }
  if (result.bHasNormals)
 {
    result.iNumNormals = (mesh.geometry.normals.length / mesh.normalDimension) | 0;
   }
 if (result.bHasUVs) 
 {
    result.iNumUVs = (mesh.geometry.uvs.length / mesh.uvDimension) | 0;
   }
 if (result.bHasColors)
 {
    result.iNumColors = (mesh.geometry.color.length / mesh.colorDimension) | 0;
   }
 if (result.bHasBoneIds)
 {
    result.iNumBoneIds = (mesh.geometry.boneIds.length / mesh.boneDimension) | 0;
   }
 if (result.bHasBoneWeights)
 {
    result.iNumBoneWeights = (mesh.geometry.boneWeights.length / mesh.boneDimension) | 0;
   }
 if (result.bHasIndices) 
 {
    result.iNumIndices = mesh.geometry.indices.length;
    result.iNumPrimitives = (result.iNumIndices / mesh.primitiveDimension) | 0;
 }
 else
 {
    result.iNumPrimitives = (result.iNumVertices / mesh.primitiveDimension) | 0;
 }
 return result;
}
unbuffer()
{
 this.isBuffered = false;
 this.buffers = 
 {
  indices: null,
  vertices: null, 
  normals: null, 
  uvs: null,
  colors: null,
  boneIds: null,
  boneWeights: null
 };
}
buffer()
{
 if (this.isBuffered) 
 {
    return;
 }
 let stats = this.stats = this.validate();
  if (stats.bHasIndices)
 {
  this.buffers.indices = $3D.gl.createBuffer();
 }
 this.buffers.vertices = $3D.gl.createBuffer();
 if (stats.bHasNormals) 
 {
  this.buffers.normals = $3D.gl.createBuffer();
 }
 if (stats.bHasUVs) 
 {
  this.buffers.uvs = $3D.gl.createBuffer();
 }
 if (stats.bHasColors)
 {
  this.buffers.colors = $3D.gl.createBuffer();
 }
 if (stats.bHasBoneIds)
 {
  this.buffers.bondIds = $3D.gl.createBuffer();
 }
 if (stats.bHasBoneWeights)
 {
  this.buffers.boneWeights = $3D.gl.createBuffer();
 }
   if (this.updateBuffer(true))
 {
    this.isBuffered = true;
  this.ready();
 }
}
updateBuffer(prevalidated)
{
  let stats = this.stats;
 if (stats.bHasIndices)
 {
  $3D.gl.bindBuffer($3D.gl.ELEMENT_ARRAY_BUFFER, this.buffers.indices);
  if (this.geometry.indices.constructor.name !== "Uint16Array") 
  {
   this.geometry.indices = new Uint16Array(this.geometry.indices);
  }
  $3D.gl.bufferData($3D.gl.ELEMENT_ARRAY_BUFFER, this.geometry.indices, this.bufferMode);
 }
 $3D.gl.bindBuffer($3D.gl.ARRAY_BUFFER, this.buffers.vertices);
 if (this.geometry.vertices.constructor.name !== "Float32Array") 
 {
  this.geometry.vertices = new Float32Array(this.geometry.vertices);
 }
 $3D.gl.bufferData($3D.gl.ARRAY_BUFFER, this.geometry.vertices, this.bufferMode);
 if (stats.bHasNormals) 
 {
  $3D.gl.bindBuffer($3D.gl.ARRAY_BUFFER, this.buffers.normals);
  if (this.geometry.normals.constructor.name !== "Float32Array") 
  {
   this.geometry.normals = new Float32Array(this.geometry.normals);
  }
  $3D.gl.bufferData($3D.gl.ARRAY_BUFFER, this.geometry.normals, this.bufferMode);
 }
 if (stats.bHasUVs) 
 {
  $3D.gl.bindBuffer($3D.gl.ARRAY_BUFFER, this.buffers.uvs);
  if (this.geometry.uvs.constructor.name !== "Float32Array") 
  {
   this.geometry.uvs = new Float32Array(this.geometry.uvs);
  }
  $3D.gl.bufferData($3D.gl.ARRAY_BUFFER, this.geometry.uvs, this.bufferMode);
 }
 if (stats.bHasColors) 
 {
  $3D.gl.bindBuffer($3D.gl.ARRAY_BUFFER, this.buffers.colors);
  if (this.geometry.colors.constructor.name !== "Uint8Array") 
  {
   this.geometry.colors = new Uint8Array(this.geometry.colors);
  }
  $3D.gl.bufferData($3D.gl.ARRAY_BUFFER, this.geometry.colors, this.bufferMode);
 }
 if (stats.bHasBoneIds) 
 {
  $3D.gl.bindBuffer($3D.gl.ARRAY_BUFFER, this.buffers.boneIds);
  if (this.geometry.boneIds.constructor.name !== "Uint8Array") 
  {
   this.geometry.boneIds = new Uint8Array(this.geometry.boneIds);
  }
  $3D.gl.bufferData($3D.gl.ARRAY_BUFFER, this.geometry.boneIds, this.bufferMode);
 }
 if (stats.bHasBoneWeights) 
 {
  $3D.gl.bindBuffer($3D.gl.ARRAY_BUFFER, this.buffers.boneWeights);
  if (this.geometry.boneWeights.constructor.name !== "Float32Array") 
  {
   this.geometry.boneWeights = new Float32Array(this.geometry.boneWeights);
  }
  $3D.gl.bufferData($3D.gl.ARRAY_BUFFER, this.geometry.boneWeights, this.bufferMode);
 }
  $3D.gl.flush();
 return true;
}
draw(worldMatrix, shader, optTexture)
{
 let mesh = this;
 let stats = mesh.stats;
    let textureId = 0;
 if (optTexture && $3D.activeTexture !== optTexture)
 {
  if ($3D.activeTexture) 
  {
   $3D.activeTexture.unbind();
  }
  textureId = optTexture.bind();
  $3D.activeTexture = optTexture;
 }
  if ($3D.activeShader !== shader) 
 {
  if ($3D.activeShader) 
  {
   $3D.activeShader.unbind();
  }
  $3D.activeShader = shader;
 }
 shader.uniforms.perspectiveMatrix.value = $3D.preferredPMatrix;  shader.uniforms.cameraViewMatrix.value = $3D.cameraViewMatrix;
 shader.uniforms.worldMatrix.value = worldMatrix;
 if (shader.uniforms.texture)
 {
  shader.uniforms.texture.value = textureId;
 }
 shader.bind();
 $3D.gl.bindBuffer($3D.gl.ARRAY_BUFFER, mesh.buffers.vertices);
 $3D.gl.vertexAttribPointer(
  shader.attribs.vertex.location, 
  mesh.vertexDimension, 
  mesh.vertexFormat, 
  false, 0, 0);
 if (shader.attribs.normal && shader.attribs.normal.location > -1)
 {
  if (stats.bHasNormals)
  {
   $3D.gl.bindBuffer($3D.gl.ARRAY_BUFFER, mesh.buffers.normals);
   $3D.gl.vertexAttribPointer(
    shader.attribs.normal.location, 
    mesh.normalDimension, 
    mesh.normalFormat, 
    false, 0, 0);
  }
  else
  {
      $3D.gl.vertexAttrib3f(shader.attribs.normal.location, 0.0, 1.0, 0.0);
  }
 }
 if (shader.attribs.uv && shader.attribs.uv.location > -1) 
 {
  if (stats.bHasUVs)
  {
   $3D.gl.bindBuffer($3D.gl.ARRAY_BUFFER, mesh.buffers.uvs);
   $3D.gl.vertexAttribPointer(
    shader.attribs.uv.location, 
    mesh.uvDimension, 
    mesh.uvFormat, 
    false, 0, 0);
  }
  else
  {
      $3D.gl.vertexAttrib2f(shader.attribs.uv.location, 0.5, 0.5);
  }
 }
 if (shader.attribs.color && shader.attribs.color.location > -1) 
 {
  if (stats.bHasColors)
  {
   $3D.gl.bindBuffer($3D.gl.ARRAY_BUFFER, mesh.buffers.colors);
   $3D.gl.vertexAttribPointer(
    shader.attribs.color.location, 
    mesh.colorDimension, 
    mesh.colorFormat, 
    false, 0, 0);
  }
  else
  {
     }
 }
 if (shader.attribs.boneId && shader.attribs.boneId.location > -1)
 {
  if (stats.bHasBoneIds)
  {
   $3D.gl.bindBuffer($3D.gl.ARRAY_BUFFER, mesh.buffers.boneIds);
   $3D.gl.vertexAttribPointer(
    shader.attribs.boneId.location, 
    mesh.boneDimension, 
    mesh.boneIdFormat, 
    false, 0, 0);
  }
  else
  {
     }
 }
 if (shader.attribs.boneWeight && shader.attribs.boneWeight.location > -1)
 {
  if (stats.bHasBoneIds)
  {
   $3D.gl.bindBuffer($3D.gl.ARRAY_BUFFER, mesh.buffers.boneIds);
   $3D.gl.vertexAttribPointer(
    shader.attribs.boneWeight.location, 
    mesh.boneDimension, 
    mesh.boneWeightFormat, 
    false, 0, 0);
  }
  else
  {
     }
 }
  {
  if (stats.bHasIndices) 
  {
   $3D.gl.bindBuffer($3D.gl.ELEMENT_ARRAY_BUFFER, mesh.buffers.indices);
   $3D.gl.drawElements(mesh.primitive, stats.iNumIndices, mesh.indexFormat, 0);
  }
  else
  {
   $3D.gl.drawArrays(mesh.primitive, 0, stats.iNumVertices);
  }
 }
 }
}
class MeshGenerator
{
static create(generator, optParams)
{
 generator = generator || MeshGenerator.IDENTITY;
 let params = props(optParams, {
  name: generator.name,
  nocache: false,
  nobuffer: false,
  method: MeshGenerator.METHOD_PLANE,   smoothing: MeshGenerator.SMOOTHING_SMOOTH,   xsteps: MeshGenerator.DEFAULT_XSTEPS,
  zsteps: MeshGenerator.DEFAULT_ZSTEPS,
  subdivisions: MeshGenerator.DEFAULT_SUBDIVISIONS,
  doubleSided: false
 });
 let mesh;
 if (!params.nocache)
 {
  mesh = $Cache.fetch("mesh", params.name);
  if (mesh)
  {
   return mesh;
  }
 }
 mesh = MeshGenerator._generate(generator, params);
 if (!params.nocache)
 {
  return $Cache.place("mesh", mesh.name, mesh);
 }
 else
 {
  return mesh;
 }
}
static _generate(generator, params)
{
 let mesh = new DevMesh(params.name, params.bufferMode || DEFAULT);
   if (params.method === "PLANE")
 {
  MeshGenerator._planarGenerate(mesh, generator, params);
 }
 else if (params.method === "CYLINDER")
 {
  MeshGenerator._cylinderGenerate(mesh, generator, params);
 }
 else if (params.method === "SPHERE")
 {
  MeshGenerator._isoGenerate(mesh, generator, params);
 }
 else
 {
  $Logger.error("Mesh generation method '" + params.method + "' is not supported.");
  return null;
 }
 mesh.isGenerated = true;
 if (!params.nobuffer) 
 {
  mesh.buffer();
 }
 return mesh;
}
static _add_point(mesh, vertex)
{
 mesh.geometry.vertices.push(vertex[0]);
 mesh.geometry.vertices.push(vertex[1]);
 mesh.geometry.vertices.push(vertex[2]);
}
static _add_uv(mesh, uv)
{
 mesh.geometry.uvs.push(uv[0]);
 mesh.geometry.uvs.push(uv[1]);
}
static _range_index(x, z, xn)
{
 return z * xn + (x % xn);
}
static _end_index(xn, zn, i)
{
 return xn * zn + i;
}
static _add_triangle(mesh, index1, index2, index3)
{
 mesh.geometry.indices.push(index1);
 mesh.geometry.indices.push(index2);
 mesh.geometry.indices.push(index3);
}
static _planarGenerate(mesh, generator, params)
{
 let add_point = MeshGenerator._add_point.bind(mesh);
 let add_uv = MeshGenerator._add_uv.bind(mesh);
 let add_tri = MeshGenerator._add_triangle.bind(mesh);
 let range_index = MeshGenerator._range_index;
 const xsteps = params.xsteps;
 const zsteps = params.zsteps;
 let xstepsp1 = xsteps + 1;
 let zstepsp1 = zsteps + 1;
   for (let z = 0; z < zstepsp1; z++)
 {
  for (let x = 0; x < xstepsp1; x++)
  {
   let vertex = [x, 0.0, z];
   let uv = [x/xsteps, 1.0 - z/zsteps];
   generator(vertex, uv, x, z);
   add_point(mesh, vertex);
   add_uv(mesh, uv)
  }
 }
 for (let z = 0; z < zsteps; z++)
 {
  for (let x = 0; x < xsteps; x++)
  {
   let p1 = range_index( x, z, xstepsp1, zstepsp1);
   let p2 = range_index(x+1, z, xstepsp1, zstepsp1);
   let p3 = range_index( x, z+1, xstepsp1, zstepsp1);
   let p4 = range_index(x+1, z+1, xstepsp1, zstepsp1);
   add_tri(mesh, p2, p1, p3);
   add_tri(mesh, p2, p3, p4);
   if (params.doubleSided)
   {
    add_tri(mesh, p2, p3, p1);
    add_tri(mesh, p2, p4, p3);
   }
  }
 }
 if (params.smoothing === MeshGenerator.SMOOTHING_SMOOTH)
 {
  mesh.computeSmoothNormals();
 }
 else if (params.smoothing === MeshGenerator.SMOOTHING_FLAT)
 {
  mesh.deindex();
  mesh.computeFlatNormals();
 }
 return mesh;
}
static _cylinderGenerate(mesh, generator, params)
{
 let add_point = MeshGenerator._add_point.bind(mesh);
 let add_uv = MeshGenerator._add_uv.bind(mesh);
 let add_tri = MeshGenerator._add_triangle.bind(mesh);
 let range_index = MeshGenerator._range_index;
 let end_index = MeshGenerator._end_index;
 const xsteps = params.xsteps;
 const ysteps = params.zsteps;
 let ystepsp1 = ysteps + 1;
 let xstepsp1 = xsteps + 1;
 for (let y = 0; y < ystepsp1; y++)
 {
  for (let x = 0; x < xstepsp1; x++)
  {
   let theta = ((x + 0.5)/xsteps) * 2.0 * Math.PI;
   let sin_theta = Math.sin(theta);
   let cos_theta = Math.cos(theta);
   let vertex = 
   [
        sin_theta,
    y/ysteps,
        cos_theta
   ];
   let uv = [x/xsteps, y/ystepsp1];
   generator(vertex, uv, theta, y/ysteps);
   add_point(mesh, vertex);
   add_uv(mesh, uv);
  }
 }
 if (!params.uncapped)
 {
  let bottom_vertex = [0.0, 0.0, 0.0];
  let bottom_uv = [0.5, 1.0];
  generator(bottom_vertex, bottom_uv, NaN, 0.0);
  add_point(mesh, bottom_vertex);
  add_uv(mesh, bottom_uv);
  let top_vertex = [0.0, 1.0, 0.0]
  let top_uv = [0.5, (ysteps + 0.5)/ystepsp1];
  generator(top_vertex, top_uv, NaN, 1.0);
  add_point(mesh, top_vertex);
  add_uv(mesh, top_uv);
 }
 for (let y = 0; y < ysteps; y++)
 {
  for (let x = 0; x < xsteps; x++)
  {
   let p1 = range_index( x, y, xstepsp1, ystepsp1);
   let p2 = range_index(x+1, y, xstepsp1, ystepsp1);    let p3 = range_index( x, y+1, xstepsp1, ystepsp1);    let p4 = range_index(x+1, y+1, xstepsp1, ystepsp1); 
   add_tri(mesh, p1, p2, p3);
   add_tri(mesh, p3, p2, p4);
  }
 }
 if (!params.uncapped)
 {
  let pbot = end_index(xstepsp1, ystepsp1, 0);
  let ptop = end_index(xstepsp1, ystepsp1, 1);
  for (let x = 0; x < xsteps; x++)
  {
   let p1 = range_index( x, 0, xstepsp1, ystepsp1);    let p2 = range_index(x+1, 0, xstepsp1, ystepsp1);    add_tri(mesh, p2, p1, pbot);
   let p3 = range_index( x, ysteps, xstepsp1, ystepsp1);    let p4 = range_index(x+1, ysteps, xstepsp1, ystepsp1);    add_tri(mesh, p3, p4, ptop);
  }
 }
 if (params.smoothing === MeshGenerator.SMOOTHING_SMOOTH)
 {
  mesh.computeSmoothNormals();
 }
 else if (params.smoothing === MeshGenerator.SMOOTHING_FLAT)
 {
  mesh.deindex();
  mesh.computeFlatNormals();
 }
 return mesh;
}
static _isoGenerate(mesh, generator, params)
{
 let subdivisions = params.subdivisions;
 const MAX_SUBDIVISIONS = 6;
 if (subdivisions > MAX_SUBDIVISIONS)
 {
  $Logger.warn("Too many subdivisions requested!!");
  subdivisions = MAX_SUBDIVISIONS;
 }
 let tempMesh = new DevMesh("TempMesh", DEFAULT);
  tempMesh.geometry.vertices = MeshPrimitives.ICOSAHEDRON.data.vertices;
 tempMesh.geometry.indices = MeshPrimitives.ICOSAHEDRON.data.indices;
 tempMesh.deindex();
  while (subdivisions > 0)
 {
  let vertices = tempMesh.geometry.vertices;
  let out = [];
  let len = vertices.length;
  for (let i = 0; i < len; i += 9)
  {
   let v1 = v3newXYZ(vertices[i+0], vertices[i+1], vertices[i+2]);
   let v2 = v3newXYZ(vertices[i+3], vertices[i+4], vertices[i+5]);
   let v3 = v3newXYZ(vertices[i+6], vertices[i+7], vertices[i+8]);
   v3eqAdd($3D.temp.vec3, v1, v2); v3scale($3D.temp.vec3, 0.5);
   v3norm($3D.temp.vec3);
   let v1_2 = v3newXYZ($3D.temp.vec3[0], $3D.temp.vec3[1], $3D.temp.vec3[2]);
      v3eqAdd($3D.temp.vec3, v1, v3); v3scale($3D.temp.vec3, 0.5);
   v3norm($3D.temp.vec3);
   let v1_3 = v3newXYZ($3D.temp.vec3[0], $3D.temp.vec3[1], $3D.temp.vec3[2]);
      v3eqAdd($3D.temp.vec3, v2, v3); v3scale($3D.temp.vec3, 0.5);
   v3norm($3D.temp.vec3);
   let v2_3 = v3newXYZ($3D.temp.vec3[0], $3D.temp.vec3[1], $3D.temp.vec3[2]);
   out.push( v1[0], v1[1], v1[2]);
   out.push(v1_2[0], v1_2[1], v1_2[2]);
   out.push(v1_3[0], v1_3[1], v1_3[2]);
   out.push( v2[0], v2[1], v2[2]);
   out.push(v2_3[0], v2_3[1], v2_3[2]);
   out.push(v1_2[0], v1_2[1], v1_2[2]);
   out.push( v3[0], v3[1], v3[2]);
   out.push(v1_3[0], v1_3[1], v1_3[2]);
   out.push(v2_3[0], v2_3[1], v2_3[2]);
   out.push(v1_2[0], v1_2[1], v1_2[2]);
   out.push(v2_3[0], v2_3[1], v2_3[2]);
   out.push(v1_3[0], v1_3[1], v1_3[2]);
  }
  tempMesh.geometry.vertices = out;
  subdivisions--;
 }
 if (params.smoothing === MeshGenerator.SMOOTHING_SMOOTH)
 {
  let normals = [];
  let n = v3new();
  let vertices = tempMesh.geometry.vertices;
  for (let i = 0; i < vertices.length; i += 3)
  {
   v3setXYZ(n, vertices[i], vertices[i+1], vertices[i+2]);
   v3norm(n);
   normals.push(n[0], n[1], n[2]);
  }
  mesh.geometry.normals = normals;
 }
 let data = tempMesh.geometry.vertices;
 let len = data.length;
 const UV_FACTOR = 1.0 / (2.0 * Math.PI);
 for (let i = 0; i < len; i += 3)
 {
  let vertex = data.slice(i, i+3);
  let x = Math.atan2(vertex[0], vertex[2]) || 0.0;
  let z = 0.5 * (vertex[1] + 1.0);
  let uv = [0.5 + UV_FACTOR * x, z];
  generator(vertex, uv, x, z);
  mesh.geometry.vertices.push(vertex[0], vertex[1], vertex[2]);
  mesh.geometry.uvs.push(uv[0], uv[1]);
 }
 if (params.smoothing === MeshGenerator.SMOOTHING_FLAT)
 {
  mesh.computeFlatNormals();
 }
 return mesh;
}
}
MeshGenerator.METHOD_CYLINDER = "CYLINDER";
MeshGenerator.METHOD_PLANE = "PLANE";
MeshGenerator.METHOD_SPHERE = "SPHERE";
MeshGenerator.SMOOTHING_SMOOTH = "SMOOTH";
MeshGenerator.SMOOTHING_FLAT = "FLAT";
MeshGenerator.SMOOTHING_NONE = "NONE";
MeshGenerator.DEFAULT_XSTEPS = 12;
MeshGenerator.DEFAULT_ZSTEPS = 10;
MeshGenerator.DEFAULT_SUBDIVISIONS = 3;
MeshGenerator.IDENTITY = function() { }
class MeshLoader
{
static create(url, optParams)
{
 let params = optParams || {};
 let mesh;
 let cacheKey = params.cacheKey || url;
 if (!params.nocache)
 {
  mesh = $Cache.fetch("mesh", cacheKey);
  if (mesh) 
  {
   return mesh;
  }
 }
 mesh = MeshLoader._load(url, params.transform);
 if (!params.nocache)
 {
  return $Cache.place("mesh", cacheKey, mesh);
 }
 else
 {
  return mesh;
 }
}
static _load(url, optTransform)
{
 let mesh = new Mesh(url, DEFAULT);
  MeshLoader._fetch(mesh, url, optTransform);
 return mesh;
}
static _fetch(mesh, url, optTransform)
{
 fetch(url, {method: "GET"}).then(MeshLoader._postFetch.bind(this, mesh, url, optTransform))
}
static _postFetch(mesh, url, optTransform, response)
{
 if (!response.ok)
 {
  $Logger.error("Failed to download mesh " + url);
 }
 else
 {
  response.text().then(MeshLoader._parse.bind(this, mesh, optTransform));
 }
}
static _parseBinary(mesh, optTransform, arrayBuffer)
{
 const view = new DataView(arrayBuffer);
 const toc = {};
                   const size = view.getUint32(8);
  toc.header = view.getUint32(16);
 toc.metadata = view.getUint32(20); 
 toc.strings = view.getUint32(24);
 toc.indices = view.getUint32(28);
 toc.vertices = view.getUint32(32);
 toc.normals = view.getUint32(36);
 toc.uvs = view.getUint32(40);
 toc.colors = view.getUint32(44);
 toc.boneIds = view.getUint32(48);
 toc.boneWeights = view.getUint32(52);
 toc.animData = view.getUint32(56);
 let seek, endSeek;
 let chapterSeek = 16 + toc.header;
  if (toc.metadata > 0) 
 {
  seek = chapterSeek;
  mesh.primitiveDimension = view.getUint8(seek++);
  mesh.vertexDimension = view.getUint8(seek++);
  mesh.normalDimension = view.getUint8(seek++);
  mesh.uvDimension = view.getUint8(seek++);
  mesh.colorDimension = view.getUint8(seek++);
  mesh.boneDimension = view.getUint8(seek++);
  chapterSeek += toc.metadata;
 }
  let numStrings = 0;
 let labels = [];
 if (toc.strings > 0)
 {
  seek = chapterSeek; endSeek = chapterSeek + toc.strings;
  numStrings = view.getUint32(seek); seek += 4;
  let stringIndex = 0;
  let curString = "";
  while (stringIndex < numStrings && seek < endSeek)
  {
   const nextByte = view.getUint8(seek++);
   if (nextByte === 0x00) {
    labels.push(curString);
    stringIndex++;
   } else {
    curString += String.fromCharCode(nextByte);
   }
  }
    chapterSeek += toc.strings;
 }
  if (toc.indices > 0)
 {
  seek = chapterSeek;
  const numIndices = view.getUint32(seek); seek += 4;
  const dataLen = numIndices * 2;
  const indices = new Uint16Array(arrayBuffer, seek, dataLen);
  mesh.geometry.indices = indices;
  chapterSeek += toc.indices;
 }
  if (toc.vertices > 0)
 {
  seek = chapterSeek;
  const numVertices = view.getUint32(seek); seek += 4;
  const dataLen = numVertices * 4 * mesh.vertexDimension;
  const vertices = new Float32Array(arrayBuffer, seek, dataLen);
  mesh.geometry.vertices = vertices;
  chapterSeek += toc.vertices;
 }
  if (toc.normals > 0)
 {
  seek = chapterSeek;
  const numNormals = view.getUint32(seek); seek += 4;
  const dataLen = numNormals * 4 * mesh.normalDimension;
  const normals = new Float32Array(arrayBuffer, seek, dataLen);
  mesh.geometry.normals = normals;
  chapterSeek += toc.normals;
 }
  if (toc.uvs > 0)
 {
  seek = chapterSeek;
  const numUVs = view.getUint32(seek); seek += 4;
  const dataLen = numUVs * 4 * mesh.uvDimension
  const uvs = new Float32Array(arrayBuffer, seek, dataLen);
  mesh.geometry.uvs = uvs;
  chapterSeek += toc.uvs;
 }
  if (toc.colors > 0)
 {
  seek = chapterSeek;
  const numColors = view.getUint32(seek); seek += 4;
  const dataLen = numColors * 1 * mesh.colorDimension;
  const colors = new Uint8Array(arrayBuffer, seek, dataLen);
  mesh.geometry.colors = colors;
  chapterSeek += toc.colors;
 }
  if (toc.boneIds > 0)
 {
  seek = chapterSeek;
  const numBoneIds = view.getUint32(seek); seek += 4;
  const dataLen = numBoneIds * 1 * mesh.boneDimension;
  const boneIds = new Uint8Array(arrayBuffer, seek, dataLen);
  mesh.geometry.boneIds = boneIds;
  chapterSeek += toc.boneIds;
 }
  if (toc.boneWeights > 0)
 {
  seek = chapterSeek;
  const numBoneWeights = view.getUint32(seek); seek += 4;
  const dataLen = numBoneWeights * 4 * mesh.boneDimension;
  const boneWeights = new Float32Array(arrayBuffer, seek, dataLen);
  mesh.geometry.boneWeights = boneWeights;
  chapterSeek += toc.boneWeights;
 }
 mesh.buffer();
}
static _parse(mesh, optTransform, text)
{
 let lines = text.split("\n");
 for (let idx = 0; idx < lines.length; idx++) 
 {
  let line = lines[idx];
    if (line.length === 0) continue;
  if (line.charAt(0) === '#') continue;
  let elements = line.split(/\s+/);
  if (elements.length === 0) continue;
  let command = elements[0];
  if (command === "mtllib") {}
  else if (command === "o") {}
  else if (command === "v")
  {
      for (let v = 1; v < elements.length; v++) 
   {
    let vx = parseFloat(elements[v]);
    if (!isNaN(vx))
    {
     mesh.geometry.vertices.push(vx);
    }
   }
  }
  else if (command === "vt")
  {
      for (let v = 1; v < elements.length; v++)
   {
    let uv = parseFloat(elements[v]);
    if (!isNaN(uv))
    {
     mesh.geometry.uvs.push(uv);
    }
   }
  }
  else if (command === "vn")
  {
      for (let v = 1; v < elements.length; v++)
   {
    let norm = parseFloat(elements[v]);
    if (!isNaN(norm))
    {
     mesh.geometry.normals.push(norm);
    }
   }
  }
  else if (command === "g") {}
  else if (command === "usemtl") {}
  else if (command === "s") {}
  else if (command === "f")
  {
      for (let f = 1; f < elements.length; f++) 
   {
    let fi = parseInt(elements[f]);
    if (!isNaN(fi))
    {
          mesh.geometry.indices.push(fi - 1);
    }
   }
  }
 }
 if (optTransform)
 {
  let transformed = [];
  let vertex = v3new();
  let vertices = mesh.geometry.vertices;
  for (let i = 0; i < vertices.length - 2; i += 3)
  {
   v3setXYZ(vertex, vertices[i], vertices[i+1], vertices[i+2]);
   v3eqTransformM4(vertex, vertex, optTransform);
   transformed.push(vertex[0], vertex[1], vertex[2]);
  }
  mesh.geometry.vertices = transformed;
 }
  mesh.buffer();
}
}
class MeshPrimitives
{
static create(primitive)
{
 let mesh = $Cache.fetch("primitive", primitive.name);
 if (mesh)
 {
  return mesh;
 }
 mesh = MeshPrimitives._buffer(primitive);
 return $Cache.place("primitive", mesh.name, mesh);
}
static _buffer(primitive)
{
 let name = primitive.name;
 let data = primitive.data;
 let mesh = new Mesh(name, DEFAULT);
 mesh.geometry.vertices = data.vertices;
 if (data.uvs)
 {
  mesh.geometry.uvs = data.uvs;
 }
 if (data.normals)
 {
  mesh.geometry.normals = data.normals;
 }
 if (data.indices)
 {
  mesh.geometry.indices = data.indices;
 }
 mesh.buffer();
 return mesh;
}
}
MeshPrimitives.TRIANGLE =
{
name: "Triangle",
data:
{
 vertices:
 [
   0.0, -1.0, 0.0,
   0.866, 0.50, 0.0,
  -0.866, 0.50, 0.0
 ],
 uvs:
 [
  0.5, 0.0,
  0.933, 0.75,
  0.067, 0.75
 ],
 normals:
 [
  0.0, 0.0, 1.0,
  0.0, 0.0, 1.0,
  0.0, 0.0, 1.0
 ]
}
};
MeshPrimitives.QUAD = 
{
name: "Quad",
data: 
{
 vertices: 
 [
  -1.0, -1.0, 0.0,
   1.0, -1.0, 0.0,
   1.0, 1.0, 0.0,
  -1.0, 1.0, 0.0
 ],
 uvs:
 [
  0.0, 0.0,
  1.0, 0.0,
  1.0, 1.0,
  0.0, 1.0
 ],
 normals:
 [
  0.0, 0.0, 1.0,
  0.0, 0.0, 1.0,
  0.0, 0.0, 1.0,
  0.0, 0.0, 1.0
 ],
 indices: [0, 1, 2, 0, 2, 3]
}
};
MeshPrimitives.TETRAHEDRON =
{
name: "Tetrahedron",
data:
{
 vertices:
 [
   0.0, -0.500, -0.866,
   0.750, -0.500, 0.433,
  -0.750, -0.500, 0.433,
   0.0, 0.866, 0.0
 ],
 indices: 
 [
  0, 1, 2,
  0, 1, 3,
  2, 0, 3,
  1, 2, 3
 ]
}
};
const ICO_X = 0.52573111;
const ICO_Z = 0.85065084;
MeshPrimitives.ICOSAHEDRON = 
{
name: "Icosahedron",
data:
{
 vertices:
 [
  -ICO_X, 0.0, ICO_Z, ICO_X, 0.0, ICO_Z, -ICO_X, 0.0, -ICO_Z, ICO_X, 0.0, -ICO_Z,
  0.0, ICO_Z, ICO_X, 0.0, ICO_Z, -ICO_X, 0.0, -ICO_Z, ICO_X, 0.0, -ICO_Z, -ICO_X,
  ICO_Z, ICO_X, 0.0, -ICO_Z, ICO_X, 0.0, ICO_Z, -ICO_X, 0.0, -ICO_Z, -ICO_X, 0.0
 ],
 indices:
 [
  4, 0, 1, 9, 0, 4, 5, 9, 4, 5, 4, 8, 8, 4, 1,
  10,8, 1, 3, 8,10, 3, 5, 8, 2, 5, 3, 7, 2, 3,
  10,7, 3, 6, 7,10, 11,7, 6, 0,11, 6, 1, 0, 6,
  1, 6,10, 0, 9,11, 11,9, 2, 2, 9, 5, 2, 7,11
 ]
}
};
MeshPrimitives.CUBE = 
{
name: "Cube",
data:
{
 vertices: 
 [
  1.0, -1.0, 1.0, 1.0, -1.0, -1.0, 1.0, 1.0, -1.0, 1.0, 1.0, 1.0, 
  -1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, -1.0, -1.0, 1.0, -1.0, 
  -1.0, -1.0, 1.0, 1.0, -1.0, 1.0, 1.0, 1.0, 1.0, -1.0, 1.0, 1.0, 
  -1.0, -1.0, -1.0, -1.0, -1.0, 1.0, -1.0, 1.0, 1.0, -1.0, 1.0, -1.0, 
  1.0, -1.0, 1.0, -1.0, -1.0, 1.0, -1.0, -1.0, -1.0, 1.0, -1.0, -1.0, 
  1.0, -1.0, -1.0, -1.0, -1.0, -1.0, -1.0, 1.0, -1.0, 1.0, 1.0, -1.0
 ],
 uvs: 
 [
  0.0, 0.0, 1.0, 0.0, 1.0, 1.0, 0.0, 1.0, 
  0.0, 0.0, 1.0, 0.0, 1.0, 1.0, 0.0, 1.0, 
  0.0, 0.0, 1.0, 0.0, 1.0, 1.0, 0.0, 1.0, 
  0.0, 0.0, 1.0, 0.0, 1.0, 1.0, 0.0, 1.0, 
  0.0, 0.0, 1.0, 0.0, 1.0, 1.0, 0.0, 1.0, 
  0.0, 0.0, 1.0, 0.0, 1.0, 1.0, 0.0, 1.0
 ],
 normals: 
 [
  1.0, 0.0, 0.0, 1.0, 0.0, 0.0, 1.0, 0.0, 0.0, 1.0, 0.0, 0.0,
  0.0, 1.0, 0.0, 0.0, 1.0, 0.0, 0.0, 1.0, 0.0, 0.0, 1.0, 0.0,
  0.0, 0.0, 1.0, 0.0, 0.0, 1.0, 0.0, 0.0, 1.0, 0.0, 0.0, 1.0,
  -1.0, 0.0, 0.0, -1.0, 0.0, 0.0, -1.0, 0.0, 0.0, -1.0, 0.0, 0.0,
  0.0, -1.0, 0.0, 0.0, -1.0, 0.0, 0.0, -1.0, 0.0, 0.0, -1.0, 0.0,
  0.0, 0.0, -1.0, 0.0, 0.0, -1.0, 0.0, 0.0, -1.0, 0.0, 0.0, -1.0
 ],
 indices: 
 [
  0, 1, 2, 0, 2, 3, 
  4, 5, 6, 4, 6, 7, 
  8, 9, 10, 8, 10, 11,
  12, 13, 14, 12, 14, 15,
  16, 17, 18, 16, 18, 19,
  20, 21, 22, 20, 22, 23
 ]
}
};

const FLAT_COLOR_VERTEX_SHADER = `
attribute vec3 aVertex;
uniform mat4 uPMatrix;
uniform mat4 uVMatrix;
uniform mat4 uWMatrix;
void main(void)
{
  gl_PointSize = 5.0;
  gl_Position = uPMatrix * uVMatrix * uWMatrix * vec4(aVertex, 1.0);
}
`;

const FLAT_COLOR_FRAGMENT_SHADER = `
#ifdef GL_ES
precision highp float;
#endif
uniform sampler2D uSampler;
uniform vec4 uColor;
void main(void)
{
  gl_FragColor = uColor;
}
`;
class Shader extends StreamingAsset
{
static create(shaderTypeConstructor, optArgs)
{
 let shaderObject = $Cache.make("shader", shaderTypeConstructor.name, shaderTypeConstructor, optArgs || []);
 if (!shaderObject.isCompiled) 
 {
  shaderObject.compile();
 }
 return (shaderObject.isCompiled ? shaderObject : null);
}
addAttribute(key, name) 
{
 this.attribs[key] = {name: name, location: -1};
 this.keyAttribs.push(key);
}
addUniform(key, name, utype, value)
{
 this.uniforms[key] = { name: name, location: null, utype: utype, value: value };
 this.keyUniforms.push(key);
}
constructor(name)
{
 super(name);
 this.isCompiled = false;
 this.program = null;
 this.vertexShader = null;
 this.fragmentShader = null;
  this.vertexShaderSource = FLAT_COLOR_VERTEX_SHADER;
 this.fragmentShaderSource = FLAT_COLOR_FRAGMENT_SHADER;
  this.attribs = {};
 this.keyAttribs = [];
 this.uniforms = {};
 this.keyUniforms = [];
 this.addAttribute("vertex", "aVertex");
 this.addUniform("perspectiveMatrix", "uPMatrix", "m4fv", $3D.perspectiveMatrix);
 this.addUniform("cameraViewMatrix", "uVMatrix", "m4fv", $3D.cameraViewMatrix);
 this.addUniform("worldMatrix", "uWMatrix", "m4fv", null);
 this.addUniform("color", "uColor", "4f", v4newRGBA(1.0, 1.0, 1.0, 1.0));
}
static buildShaderPart(shaderSource, shaderType)
{
 let shaderPart = $3D.gl.createShader(shaderType);
 $3D.gl.shaderSource(shaderPart, shaderSource);
 $3D.gl.compileShader(shaderPart);
 if (!$3D.gl.getShaderParameter(shaderPart, $3D.gl.COMPILE_STATUS)) 
 {
  $Logger.error($3D.gl.getShaderInfoLog(shaderPart));
  return null;
 }
 return shaderPart;
}
compile()
{
 this.vertexShader = Shader.buildShaderPart(this.vertexShaderSource, $3D.gl.VERTEX_SHADER);
 this.fragmentShader = Shader.buildShaderPart(this.fragmentShaderSource, $3D.gl.FRAGMENT_SHADER);
 if (!this.vertexShader || !this.fragmentShader) 
 {
  $Logger.log("Cannot link shader because of build errors.");
  return;
 }
 this.program = $3D.gl.createProgram();
 $3D.gl.attachShader(this.program, this.vertexShader);
 $3D.gl.attachShader(this.program, this.fragmentShader);
 $3D.gl.linkProgram(this.program);
 if (!$3D.gl.getProgramParameter(this.program, $3D.gl.LINK_STATUS))
 {
  $Logger.error($3D.gl.getShaderInfoLog(this.program));
  return;
 }  
 for (let attribKey of this.keyAttribs)
 {
  let attrib = this.attribs[attribKey];
  if (attrib)
  {
   attrib.location = $3D.gl.getAttribLocation(this.program, attrib.name);
  }
 }
 for (let uniformKey of this.keyUniforms)
 {
  let uniform = this.uniforms[uniformKey];
  if (uniform)
  {
   uniform.location = $3D.gl.getUniformLocation(this.program, uniform.name);
  }
 }
 $3D.gl.flush();
  this.isCompiled = true;
 this.ready();
}
bind() 
{
  $3D.gl.useProgram(this.program);
  for (let uniformKey of this.keyUniforms)
 {
  let uniform = this.uniforms[uniformKey];
  if (uniform && uniform.location && uniform.value !== null)
  {
   switch (uniform.utype)
   {
   case "m4fv": 
    {
     $3D.gl.uniformMatrix4fv(uniform.location, false, uniform.value);
     break;
    }
   case "4fv": 
    {
     $3D.gl.uniform4fv(uniform.location, uniform.value);
     break;
    }
   case "4f":
    {
     $3D.gl.uniform4f(uniform.location,
      uniform.value[0], uniform.value[1], uniform.value[2], uniform.value[3]);
     break;
    }
   case "3f": 
    {
     $3D.gl.uniform3f(uniform.location,
      uniform.value[0], uniform.value[1], uniform.value[2]);
     break;
    }
   case "2f": 
    {
     $3D.gl.uniform2f(uniform.location,
      uniform.value[0], uniform.value[1]);
     break;
    }
   case "1f": 
    {
     $3D.gl.uniform1f(uniform.location, uniform.value);
     break;
    }
   case "1i":
    {
     $3D.gl.uniform1i(uniform.location, uniform.value);
     break;
    }
   default: 
    {
         break;
    }
   }
  }
 }
  for (let attribKey of this.keyAttribs)
 {
  let attrib = this.attribs[attribKey];
  if (attrib && attrib.location > -1)
  {
   $3D.gl.enableVertexAttribArray(attrib.location);
  }
 }
}
unbind()
{
   for (let attribKey of this.keyAttribs)
 {
  let attrib = this.attribs[attribKey];
  if (attrib) 
  {
   $3D.gl.disableVertexAttribArray(attrib);
  }
 }
}
}

const UV_TEST_VERTEX_SHADER = `
attribute vec3 aVertex;
attribute vec2 aTexCoord;
uniform mat4 uPMatrix;
uniform mat4 uVMatrix;
uniform mat4 uWMatrix;
varying vec2 vTexCoord;
void main(void)
{
  gl_Position = uPMatrix * uVMatrix * uWMatrix * vec4(aVertex, 1.0);
  vTexCoord = aTexCoord;
}
`;

const UV_TEST_FRAGMENT_SHADER = `
#ifdef GL_ES
precision highp float;
#endif
uniform sampler2D uSampler;
uniform vec4 uColor;
varying vec2 vTexCoord;
void main(void)
{
  gl_FragColor = vec4(vTexCoord, 0.5, 1.0);
}
`;
class UVTestShader extends Shader 
{
constructor(name)
{
 super(name);
 this.vertexShaderSource = UV_TEST_VERTEX_SHADER;
 this.fragmentShaderSource = UV_TEST_FRAGMENT_SHADER;
 this.addAttribute("uv", "aTexCoord");
}
}

const TEXTURE_VERTEX_SHADER = `
attribute vec3 aVertex;
attribute vec2 aTexCoord;
uniform mat4 uPMatrix;
uniform mat4 uVMatrix;
uniform mat4 uWMatrix;
varying vec2 vTexCoord;
void main(void)
{
  gl_Position = uPMatrix * uVMatrix * uWMatrix * vec4(aVertex, 1.0);
  vTexCoord = aTexCoord;
}
`;

const TEXTURE_FRAGMENT_SHADER = `
#ifdef GL_ES
precision highp float;
#endif
uniform sampler2D uSampler;
uniform vec4 uColor;
varying vec2 vTexCoord;
void main(void)
{
  gl_FragColor = texture2D(uSampler, 1.0 * vTexCoord) * uColor;
}
`;
class TextureShader extends Shader 
{
constructor(name)
{
 super(name);
 this.vertexShaderSource = TEXTURE_VERTEX_SHADER;
 this.fragmentShaderSource = TEXTURE_FRAGMENT_SHADER;
 this.addAttribute("uv", "aTexCoord");
 this.addUniform("texture", "uSampler", "1i", 0);
}
}
class Texture extends StreamingAsset
{
constructor(name, filterMode)
{
 super(name);
 this.url = null;
 this.isBuffered = false;
 this.image = null;
 this.width = $3D.canvas2dSize;
 this.height = $3D.canvas2dSize;
 this.webglFlip = true;
 this.pixelFormat = $3D.gl.RGB;  this.dataType = $3D.gl.UNSIGNED_BYTE;
 this.nearFilter = filterMode || $3D.gl.LINEAR;
 this.farFilter = filterMode || $3D.gl.LINEAR;
 this.clampS = false;
 this.clampT = false;
 this.glTexture = $3D.gl.createTexture();
}
buffer(bitmap) 
{
 this.update(bitmap);
 this.isBuffered = true;
 this.ready();
}
update(bitmap)
{
 if (bitmap) 
 {
  this.width = bitmap.width;
  this.height = bitmap.height;
 }
  $3D.gl.bindTexture($3D.gl.TEXTURE_2D, this.glTexture);
 $3D.gl.pixelStorei($3D.gl.UNPACK_FLIP_Y_WEBGL, this.webglFlip);
 if (bitmap) 
 {
  $3D.gl.texImage2D($3D.gl.TEXTURE_2D, 0, 
   this.pixelFormat, this.pixelFormat, 
   this.dataType, bitmap);
 }
 else
 {
  $3D.gl.texImage2D($3D.gl.TEXTURE_2D, 0,
   this.pixelFormat, this.width, this.height, 0, this.pixelFormat,
   this.dataType, null);
 }
  $3D.gl.texParameteri($3D.gl.TEXTURE_2D, $3D.gl.TEXTURE_MAG_FILTER, this.nearFilter);
 $3D.gl.texParameteri($3D.gl.TEXTURE_2D, $3D.gl.TEXTURE_MIN_FILTER, this.farFilter);
  $3D.gl.texParameteri($3D.gl.TEXTURE_2D, $3D.gl.TEXTURE_WRAP_S, 
  this.clampS ? $3D.gl.CLAMP_TO_EDGE : $3D.gl.REPEAT);
 $3D.gl.texParameteri($3D.gl.TEXTURE_2D, $3D.gl.TEXTURE_WRAP_T, 
  this.clampT ? $3D.gl.CLAMP_TO_EDGE : $3D.gl.REPEAT);
 if (bitmap)
 {
  $3D.gl.generateMipmap($3D.gl.TEXTURE_2D);
  $3D.gl.flush();
 }
}
bind(index) 
{
 let _index = index || 0;
 if (!this.isBuffered) 
 {
  $Logger.error("Texture is not buffered.");
  return -1;
 }
 if (_index === 0) {
  $3D.gl.activeTexture($3D.gl.TEXTURE0);
 } else if (_index === 1) {
  $3D.gl.activeTexture($3D.gl.TEXTURE1);
 } else if (_index === 2) {
  $3D.gl.activeTexture($3D.gl.TEXTURE2);
 } else if (_index === 3) {
  $3D.gl.activeTexture($3D.gl.TEXTURE3);
 }
 $3D.gl.bindTexture($3D.gl.TEXTURE_2D, this.glTexture);
 return _index;
}
unbind() { }
}
class TextureGenerator
{
static create(generator, optParams)
{
 let params = props(optParams, {
  name: generator.name,
  size: 512,   pixelFormat: $3D.gl.RGBA,
  filterMode: DEFAULT,
  wrap: true,
  nocache: false
 });
 let texture;
 if (!params.nocache)
 {
  texture = $Cache.fetch("texture", params.name);
  if (texture)
  {
   return texture;
  }
 }
 texture = TextureGenerator._generate(generator, params);
 if (!params.nocache)
 {
  return $Cache.place("texture", texture.name, texture);
 }
 else
 {
  return texture;
 }
}
static _generate(generator, params)
{
 let texture = new Texture(params.name, params.filterMode);
 texture.clampS = !params.wrap;
 texture.clampT = !params.wrap;
  let SIZE = params.size | 0;
 texture.pixelFormat = params.pixelFormat;
 texture.image = $3D.context2d.createImageData(SIZE, SIZE);
 let data = texture.image.data;
 for (let y = 0; y < SIZE; y++) 
 {
  for (let x = 0; x < SIZE; x++) 
  {
   let color = generator(x / SIZE, y / SIZE);
   data[4*(x+y*SIZE)+0] = color[0];
   data[4*(x+y*SIZE)+1] = color[1];
   data[4*(x+y*SIZE)+2] = color[2];
   data[4*(x+y*SIZE)+3] = (color.length > 3 ? color[3] : 255);
  }
 }
 texture.buffer(texture.image);
 return texture;
}
}
class TextureLoader
{
static create(url, options)
{
 let texture = $Cache.fetch("texture", url);
 if (texture)
 {
  return texture;
 }
 texture = TextureLoader._load(url, options);
 return $Cache.place("texture", texture.name, texture);
}
static _load(url, options)
{
 let texture = new Texture(url, options);
  texture.url = url;
 texture.image = new Image();
 texture.image.onload = TextureLoader._onload.bind(this, texture);
 texture.image.src = texture.url;
 return texture;
}
static _onload(texture)
{
 texture.buffer(texture.image);
}
}
class GameInput
{
constructor ()
{
  $Input = this;
 $Input.firstGestureCallback = null;
 $Input.MOUSE_SENSITIVITY = 0.5;
 $Input.KEYBOARD_HISTORY_LEN = 10;
 $Input.pointerLockedRequested = false;
 $Input.pointerLockEnabled = false;
 $Input.CONSTANTS = 
 {
    V_JOYSTICK: "joystick",
  V_BUTTON1: "button1",
  V_BUTTON2: "button2",
    M_LEFT: 0,
  M_MIDDLE: 1,
  M_RIGHT: 2,
    K_UP: 38,
  K_LEFT: 37,
  K_DOWN: 40,
  K_RIGHT: 39,
    K_ENTER: 13,
  K_SPACE: 32,
  K_BACKSPACE: 8,
  K_DEL: 46,
  K_SHIFT: 16,
  K_CTRL: 17,
  K_LSHIFT: 160,
  K_RSHIFT: 161,
    K_0: 48,
  K_1: 49,
  K_2: 50,
  K_3: 51,
  K_4: 52,
  K_5: 53,
  K_6: 54,
  K_7: 55,
  K_8: 56,
  K_9: 57,
    K_A: 65,
  K_B: 66,
  K_C: 67,
  K_D: 68,
  K_E: 69,
  K_F: 70,
  K_G: 71,
  K_H: 72,
  K_I: 73,
  K_J: 74,
  K_K: 75,
  K_L: 76,
  K_M: 77,
  K_N: 78,
  K_O: 79,
  K_P: 80,
  K_Q: 81,
  K_R: 82,
  K_S: 83,
  K_T: 84,
  K_U: 85,
  K_V: 86,
  K_W: 87,
  K_X: 88,
  K_Y: 89,
  K_Z: 90
 };
 $Input.touchRegions = { };
 $Input.namedTouchRegions = [];
 $Input.mouseState = 
 {
  x: 0.0, y: 0.0,
  dx: 0.0, dy: 0.0,
  buttonsHit: {},
  buttonsReleased: {},
  buttonsHeld: {}
 };
 $Input.keyboardState =
 {
  keysHit: {},
  keysReleased: {},
  keysHeld: {},
  keyHistory: []
 };
  $Input.keyCombos = {};
  // Konami is a registered trademark of Konami Holdings Corporation.
 // Team Duck is not affiliated with Konami Holdings Corporation in any way.
 // The "Konami Code" is a reference to the 1987 NES game "Contra" and
 // is used only as a subtle homage/easter-egg for retro-game players.
 // 
 $Input.registerCombo("KONAMI_CODE", 
  [$Input.CONSTANTS.K_UP, $Input.CONSTANTS.K_UP, 
  $Input.CONSTANTS.K_DOWN, $Input.CONSTANTS.K_DOWN, 
  $Input.CONSTANTS.K_LEFT, $Input.CONSTANTS.K_RIGHT, 
  $Input.CONSTANTS.K_LEFT, $Input.CONSTANTS.K_RIGHT, 
  $Input.CONSTANTS.K_B, $Input.CONSTANTS.K_A]
 );
  $Input.root = $3D.canvas; 
 window.onkeydown = $Input._onKeyDown;
 window.onkeyup = $Input._onKeyUp;
 $Input.root.onmousedown = $Input._onMouseDown;
 $Input.root.onmouseup = $Input._onMouseUp;
 $Input.root.onmousemove = $Input._onMouseMove;
 $Input.root.onmouseout = $Input._onMouseOut;
 $Input.root.ontouchstart = $Input._onTouchStart;
 $Input.root.ontouchend = $Input._onTouchEnd;
 $Input.root.ontouchcancel = $Input._onTouchCancel;
 $Input.root.ontouchmove = $Input._onTouchMove;
 $Input.root.ongesturestart = $Input._onPrevent;
 $Input.root.ongesturechange = $Input._onPrevent;
 $Input.root.ongestureend = $Input._onPrevent;
 $Input.root.ondragstart = function () { return false; };
}
_onPrevent(_event)
{
 if (!_event) _event = window.event;
 _event.preventDefault();
}
_onKeyDown(_event)
{
 if (!_event) _event = window.event;
 let keyCode = _event.keyCode;
 $Input.keyboardState.keysHeld[keyCode] = true;
 $Input.keyboardState.keysHit[keyCode] = true;
 }
_onKeyUp(_event)
{
 if (!_event) _event = window.event;
 let keyCode = _event.keyCode;
 $Input.keyboardState.keysHeld[keyCode] = false;
 $Input.keyboardState.keysReleased[keyCode] = true;
 $Input.keyboardState.keyHistory.push(keyCode);
 if ($Input.keyboardState.keyHistory.length > $Input.KEYBOARD_HISTORY_LEN) 
 {
  $Input.keyboardState.keyHistory.splice(0, 1);
 }
 }
_onMouseDown(_event)
{
 if (!_event) _event = window.event;
 let mouseCode = _event.button;
  if ($Input.firstGestureCallback) {
  $Input.firstGestureCallback();
  $Input.firstGestureCallback = null;
 }
 $Input.mouseState.buttonsHeld[mouseCode] = true;
 $Input.mouseState.buttonsHit[mouseCode] = true;
 }
_onMouseUp(_event)
{
 if (!_event) _event = window.event;
 let mouseCode = _event.button;
 $Input.mouseState.buttonsHeld[mouseCode] = false;
 $Input.mouseState.buttonsReleased[mouseCode] = true;
  if (mouseCode === $Input.CONSTANTS.M_RIGHT)
 {
  _event.preventDefault();
 }
}
_onMouseMove(_event)
{
 if (!_event) _event = window.event;
 $Input.mouseState.x = (_event.clientX || 0);
 $Input.mouseState.y = (_event.clientY || 0);
 $Input.mouseState.dx = (_event.movementX || 0) * $Input.MOUSE_SENSITIVITY;
 $Input.mouseState.dy = (_event.movementY || 0) * $Input.MOUSE_SENSITIVITY;
 _event.preventDefault();
}
_onMouseOut(_event)
{
 if (!_event) _event = window.event;
 if ($3D && _event.originalTarget === $3D.canvas)
 {
  $Input.mouseState.buttonsHeld = {};
 }
}
_onTouchStart(_event)
{
 if (!_event) _event = window.event;
  if ($Input.firstGestureCallback) {
  $Input.firstGestureCallback();
  $Input.firstGestureCallback = null;
 }
 for (let touch of _event.touches)
 {
  let tx = touch.clientX;
  let ty = touch.clientY;
  let tid = touch.identifier;
  for (let regionName of $Input.namedTouchRegions)
  {
   let region = $Input.touchRegions[regionName];
   if ($Input._isTouchInRegion(region, tx, ty))
   {
        let coord = $Input._toRegionCoord(region, tx, ty);
    region.state.push({
     id: tid,
     x: coord[0],
     y: coord[1]
    });
    region.hit = true;
   }
  }
 }
}
_onTouchMove(_event)
{
 if (!_event) _event = window.event;
 for (let touch of _event.changedTouches)
 {
  let tx = touch.clientX;
  let ty = touch.clientY;
  let tid = touch.identifier;
  for (let regionName of $Input.namedTouchRegions)
  {
   let region = $Input.touchRegions[regionName];
   let index = $Input._regionTrackingTouch(region, tid);
   if (index >= 0) 
   {
        let coord = $Input._toRegionCoord(region, tx, ty);
    let record = region.state[index];
    record.dx = coord[0] - record.x;
    record.dy = coord[0] - record.y;
    record.x = coord[0];
    record.y = coord[1];
   }
  }
 }
 _event.preventDefault();
}
_onTouchEnd(_event)
{
 if (!_event) _event = window.event;
 for (let touch of _event.changedTouches)
 {
      let tid = touch.identifier;
  for (let regionName of $Input.namedTouchRegions)
  {
   let region = $Input.touchRegions[regionName];
   let index = $Input._regionTrackingTouch(region, tid);
   if (index >= 0)
   {
        region.state.splice(index, 1);
    region.released = true;
   }
  }
 }
 if (_event.touches && _event.touches.length === 0)
 {
  $Input._clearAllTouches();
 }
}
_onTouchCancel(_event)
{
 $Input._onTouchEnd(_event);
}
tick()
{
  $Input.keyboardState.keysHit = {};
 $Input.keyboardState.keysReleased = {};
 $Input.mouseState.buttonsHit = {};
 $Input.mouseState.buttonsReleased = {};
 $Input.mouseState.dx = 0.0;
 $Input.mouseState.dy = 0.0;
  for (let regionName of $Input.namedTouchRegions)
 {
  let region = $Input.touchRegions[regionName];
  region.hit = false;
  region.released = false;
  region.pos[0] = 0;
  region.pos[1] = 0;
  region.motion[0] = 0;
  region.motion[1] = 0;
  if (region.state.length > 0) {
   region.held = true;
   for (let state of region.state) {
    if (!isNaN(state.x) && !isNaN(state.y)) {
     region.pos[0] = state.x;
     region.pos[1] = state.y;
    }
    if (!isNaN(state.dx) && !isNaN(state.dy)) {
     region.motion[0] = state.dx;
     region.motion[1] = state.dy;
    }
   }
  } else {
   region.held = false;
  }
 }
}
_regionTrackingTouch(region, tid)
{
 for (let i = 0; i < region.state.length; i++) 
 {
  if (region.state[i].id === tid) {
   return i;
  }
 }
 return -1;
}
_toRegionCoord(region, tx, ty)
{
 let x = 2.0 * (tx - region.cx) / region.w;
 let y = 2.0 * (ty - region.cy) / region.h;
 if (x > 1.0) x = 1.0;
 if (x < -1.0) x = -1.0;
 if (y > 1.0) y = 1.0;
 if (y < -1.0) y = -1.0;
 return [x, y];
}
_isTouchInRegion(region, tx, ty)
{
 let d_x = 2.0 * (tx - region.cx);
 let d_y = 2.0 * (ty - region.cy);
 return (Math.abs(d_x) <= region.w && Math.abs(d_y) <= region.h);
}
_clearAllTouches()
{
 for (let regionName of $Input.namedTouchRegions)
 {
  let region = $Input.touchRegions[regionName];
  if (region.state.length)
  {
   region.state.splice(0, region.state.length);
  }
 }
}
addTouchRegion(name, cx, cy, w, h)
{
 cx = cx || 0;
 cy = cy || 0;
 w = w || 1;
 h = h || 1;
 if ($Input.namedTouchRegions.indexOf(name) < 0) {
  $Input.touchRegions[name] = {
   hit: false,
   held: false,
   released: false,
   pos: [0, 0],
   motion: [0, 0],
   state: []
  };
  $Input.namedTouchRegions.push(name);
 }
 $Input.moveTouchRegion(name, cx, cy, w, h);
}
moveTouchRegion(name, cx, cy, w, h)
{
 let region = $Input.getTouchRegion(name);
 region.cx = cx;
 region.cy = cy;
 region.w = w;
 region.h = h;
}
getTouchRegion(name)
{
 return $Input.touchRegions[name] || {};
}
touchRegionHeld(name)
{
 let region = $Input.getTouchRegion(name);
 return region.held || false;
}
touchRegionHit(name)
{
 let region = $Input.getTouchRegion(name);
 return region.hit || false;
}
touchRegionReleased(name)
{
 let region = $Input.getTouchRegion(name);
 return region.released || false;
}
touchRegionPosition(name)
{
 let pos = [0.0, 0.0];
 let region = $Input.getTouchRegion(name);
 if (region.pos) {
  pos[0] = region.pos[0];
  pos[1] = region.pos[1];
 }
 return pos;
}
touchRegionMovement(name)
{
 let motion = [0.0, 0.0];
 let region = $Input.getTouchRegion(name);
 if (region.motion) {
  motion[0] = region.motion[0];
  motion[1] = region.motion[1];
 }
 return motion;
}
mousePosition()
{
 return [$Input.mouseState.x, $Input.mouseState.y];
}
mouseMovement()
{
 return [$Input.mouseState.dx, $Input.mouseState.dy];
}
mouseHeld(button)
{
 return $Input.mouseState.buttonsHeld[button] || false;
}
mousePressed(button)
{
 return $Input.mouseState.buttonsHit[button] || false;
}
mouseReleased(button)
{
 return $Input.mouseState.buttonsReleased[button] || false;
}
keyHeld(key)
{
 return $Input.keyboardState.keysHeld[key] || false;
}
keysHeld(listOfKeys)
{
 for (let key of listOfKeys)
 {
  if ($Input.keyHeld(key))
  {
   return true;
  }
 }
 return false;
}
chordHeld(listOfKeys)
{
 if (listOfKeys && listOfKeys.length)
 {
  let result = true;
  for (let key of listOfKeys)
  {
   result = result && $Input.keyHeld(key);
  }
  return result;
 }
 }
keyHit(key)
{
 return $Input.keyboardState.keysHit[key] || false;
}
keysHit(listOfKeys)
{
 for (let key of listOfKeys)
 {
  if ($Input.keyHit(key)) 
  {
   return true;
  }
 }
 return false;
}
keyReleased(key)
{
 return $Input.keyboardState.keysReleased[key] || false;
}
keysReleased(listOfKeys)
{
 for (let key of listOfKeys)
 {
  if ($Input.keyReleased(key))
  {
   return true;
  }
 }
 return false;
}
registerCombo(comboName, comboSequence)
{
 $Input.keyCombos[comboName] = comboSequence;
}
comboEntered(comboName)
{
 let sequence = comboSequence;
 if (sequence) 
 {
  let keyHistory = $Input.keyboardState.keyHistory;
  keyHistory = keyHistory.slice(keyHistory.length - sequence.length);
  if (keyHistory.length !== sequence.length) 
  {
   return false;
  }
  for (let idx = 0; idx < sequence.length; idx++)
  {
   if (sequence[idx] !== keyHistory[idx])
   {
    return false;
   }
  }
  return true;
 }
 }
hookFirstGesture(callback)
{
 $Input.firstGestureCallback = callback;
}
deviceSupportsTouch()
{
 return window.ontouchstart !== undefined;
}
}
class MobileOverlay extends SceneNode
{
constructor()
{
 super();
 this.defaultShader = Shader.create(TextureShader);
 this.buttonTextures = [
  TextureGenerator.create(MobileOverlay.texButtonUnpressed),
  TextureGenerator.create(MobileOverlay.texButtonDepressed)
 ];
 this.joyBackground = new RectNode("JoyBG");
 this.joyBackground.shader = this.defaultShader;
 this.joyBackground.texture = TextureGenerator.create(MobileOverlay.texJoyBackground);
  this.addChild(this.joyBackground);
 this.joyForeground = new RectNode("JoyFG");
 this.joyForeground.shader = this.defaultShader;
 this.joyForeground.texture = TextureGenerator.create(MobileOverlay.texJoyYoke);
  this.addChild(this.joyForeground);
 this.buttonOne = new RectNode("Button1");
 this.buttonOne.shader = this.defaultShader;
 this.buttonOne.texture = this.buttonTextures[0];
  this.addChild(this.buttonOne);
 this.buttonTwo = new RectNode("Button2");
 this.buttonTwo.shader = this.defaultShader;
 this.buttonTwo.texture = this.buttonTextures[0];
  this.addChild(this.buttonTwo);
 $Input.addTouchRegion($Input.CONSTANTS.V_JOYSTICK);
 $Input.addTouchRegion($Input.CONSTANTS.V_BUTTON1);
 $Input.addTouchRegion($Input.CONSTANTS.V_BUTTON2);
 this.updatePosition();
 $Event.subscribe("RESIZE", this, this.updatePosition.bind(this));
}
updatePosition()
{
 this.joySize = 160;
 this.joyCenterX = 40 + 0.5 * this.joySize;
 this.joyCenterY = $3D.screenHeight - 40 - 0.5 * this.joySize;
 this.yokeSize = 80;
 this.buttonOneSize = 80;
 let buttonOneCenterX = $3D.screenWidth - 80 - 0.5 * this.buttonOneSize;
 let buttonOneCenterY = $3D.screenHeight - 80 - 0.5 * this.buttonOneSize;
 this.buttonTwoSize = 60;
 let buttonTwoCenterX = $3D.screenWidth - 20 - 0.5 * this.buttonTwoSize;
 let buttonTwoCenterY = $3D.screenHeight - 20 - 0.5 * this.buttonTwoSize;
 let joyX = this.joyCenterX - 0.5 * this.joySize;
 let joyY = this.joyCenterY - 0.5 * this.joySize;
 let yokeX = this.joyCenterX - 0.5 * this.yokeSize;
 let yokeY = this.joyCenterY - 0.5 * this.yokeSize;
 let buttonOneX = buttonOneCenterX - 0.5 * this.buttonOneSize;
 let buttonOneY = buttonOneCenterY - 0.5 * this.buttonOneSize;
 let buttonTwoX = buttonTwoCenterX - 0.5 * this.buttonTwoSize;
 let buttonTwoY = buttonTwoCenterY - 0.5 * this.buttonTwoSize;
 this.joyBackground.setSize(joyX, joyY, this.joySize, this.joySize);
 this.joyForeground.setSize(yokeX, yokeY, this.yokeSize, this.yokeSize);
 this.buttonOne.setSize(buttonOneX, buttonOneY, this.buttonOneSize, this.buttonOneSize);
 this.buttonTwo.setSize(buttonTwoX, buttonTwoY, this.buttonTwoSize, this.buttonTwoSize);
 $Input.moveTouchRegion($Input.CONSTANTS.V_JOYSTICK, this.joyCenterX, this.joyCenterY, this.joySize, this.joySize);
 $Input.moveTouchRegion($Input.CONSTANTS.V_BUTTON1, buttonOneCenterX, buttonOneCenterY, this.buttonOneSize, this.buttonOneSize);
 $Input.moveTouchRegion($Input.CONSTANTS.V_BUTTON2, buttonTwoCenterX, buttonTwoCenterY, this.buttonTwoSize, this.buttonTwoSize);
}
update (dt)
{
 let yokeX = this.joyCenterX - 0.5 * this.yokeSize;
 let yokeY = this.joyCenterY - 0.5 * this.yokeSize;
 let touchJoy = $Input.touchRegionPosition($Input.CONSTANTS.V_JOYSTICK);
 yokeX += touchJoy[0] * 0.5 * this.joySize;
 yokeY += touchJoy[1] * 0.5 * this.joySize;
 this.joyForeground.setSize(yokeX, yokeY, this.yokeSize, this.yokeSize);
 if ($Input.touchRegionHit($Input.CONSTANTS.V_BUTTON1) ||
  $Input.touchRegionHeld($Input.CONSTANTS.V_BUTTON1))
 {
  this.buttonOne.texture = this.buttonTextures[1];
 }
 else
 {
  this.buttonOne.texture = this.buttonTextures[0];
 }
 if ($Input.touchRegionHit($Input.CONSTANTS.V_BUTTON2) ||
  $Input.touchRegionHeld($Input.CONSTANTS.V_BUTTON2))
 {
  this.buttonTwo.texture = this.buttonTextures[1];
 }
 else
 {
  this.buttonTwo.texture = this.buttonTextures[0];
 }
 super.update(dt);
}
static texJoyBackground(x, y) {
 let cx = x - 0.5; let cy = y - 0.5;
 let d2 = cx * cx + cy * cy;
 if (d2 < 0.25) {
  let a = (255 * d2 * 4) | 0;
  return [200, 200, 200, a];
 } else {
  return [0, 0, 0, 0];
 }
}
static texJoyYoke(x, y) {
 let cx = x - 0.5; let cy = y - 0.5;
 let d2 = cx * cx + cy * cy;
 if (d2 < 0.25) {
  let a1 = 255 * d2 * 4 | 0;
  let a2 = 255 * (1.0 - d2) | 0;
  let a = Math.max(a1, a2);
  return [a, a, a, 255];
 } else {
  return [0, 0, 0, 0];
 }
}
static texButtonUnpressed(x, y) {
 let cx = x - 0.5; let cy = y - 0.5;
 let d2 = cx * cx + cy * cy;
 if (d2 < 0.25) {
  let a = (0.9 * 255 * d2 * 4) | 0;
  let g = 128 + a * (cx + cy + cx * cy) | 0;
  g = Math.max(Math.min(g, 255), 0);
  return [g, g, g, 200];
 } else {
  return [128, 128, 128, 0];
 }
}
static texButtonDepressed(x, y) {
 let cx = x - 0.5; 
 let cy = y - 0.5;
 if (cx > 0) cx = -cx;
 if (cy > 0) cy = -cy;
 let d2 = cx * cx + cy * cy;
 if (d2 < 0.25) {
  let a = (0.9 * 255 * d2 * 4) | 0;
  let g = 64 + a * (-cx * cy + cx + cy) | 0;
  g = Math.max(Math.min(g, 255), 0);
  return [g, g, g, 200];
 } else {
  return [128, 128, 128, 0];
 }
}
}
function m3new()
{
const m3 = new Float32Array(9);
m3[0] = 1.0;
m3[4] = 1.0;
m3[8] = 1.0;
return m3;
}
function m4new()
{
const m4 = new Float32Array(16);
m4[0] = 1.0;
m4[5] = 1.0;
m4[10] = 1.0;
m4[15] = 1.0;
return m4;
}
function m3eqMultiply(o, m3a, m3b)
{
for (let i = 0; i < 3; i++)
{
 const i3 = 3*i;
 for (let j = 0; j < 3; j++)
 {
  o[i3 + j] = 0.0;
  for (let k = 0; k < 3; k++)
  {
   o[i3 + j] += m3b[i3 + k] * m3a[3*k + j];
  }
 }
}
}
function m4eqMultiply(o, m4a, m4b)
{
for (let i = 0; i < 4; i++)
{
 const i4 = 4*i;
 for (let j = 0; j < 4; j++)
 {
  o[i4 + j] = 0.0;
  for (let k = 0; k < 4; k++)
  {
   o[i4 + j] += m4b[i4 + k] * m4a[4*k + j];
  }
 }
}
}
function m3setM3(o, m3)
{
for (let i = 0; i < 9; i++) 
{
 o[i] = m3[i];
}
}
function m4setM4(o, m4)
{
for (let i = 0; i < 16; i++) 
{
 o[i] = m4[i];
}
}
function m4setI(m4)
{
m4[0] = 1.0;
m4[1] = 0.0;
m4[2] = 0.0;
m4[3] = 0.0;
m4[4] = 0.0;
m4[5] = 1.0;
m4[6] = 0.0;
m4[7] = 0.0;
m4[8] = 0.0;
m4[9] = 0.0;
m4[10] = 1.0;
m4[11] = 0.0;
m4[12] = 0.0;
m4[13] = 0.0;
m4[14] = 0.0;
m4[15] = 1.0;
}
function m3setM4(o, m4)
{
o[0] = m4[0];
o[1] = m4[1];
o[2] = m4[2];
o[3] = m4[4];
o[4] = m4[5];
o[5] = m4[6];
o[6] = m4[8];
o[7] = m4[9];
o[8] = m4[10];
}
function m4setM3Pos(o, m3, p)
{
o[0] = m3[0];
o[1] = m3[1];
o[2] = m3[2];
o[3] = 0.0;
o[4] = m3[3];
o[5] = m3[4];
o[6] = m3[5];
o[7] = 0.0;
o[8] = m3[6];
o[9] = m3[7];
o[10] = m3[8];
o[11] = 0.0;
o[12] = p[0];
o[13] = p[1];
o[14] = p[2];
o[15] = 1.0;
}
function m4setPos(m4, pos)
{
m4setI(m4);
m4[12] = pos[0];
m4[13] = pos[1];
m4[14] = pos[2];
}
function m4setInvPos(m4, pos)
{
m4setI(m4);
m4[12] = -pos[0];
m4[13] = -pos[1];
m4[14] = -pos[2];
}
function m4setScaleV3(m4, v)
{
m4setI(m4);
m4[0] = v[0];
m4[5] = v[1];
m4[10] = v[2];
}
function m3setRotQ(m3, q)
{
const qw = q[0];
const qx = q[1];
const qy = q[2];
const qz = q[3];
const x2 = 2.0 * qx;
const y2 = 2.0 * qy;
const z2 = 2.0 * qz;
const wx2 = qw * x2;
const wy2 = qw * y2;
const wz2 = qw * z2;
const xx2 = qx * x2;
const xy2 = qx * y2;
const xz2 = qx * z2;
const yy2 = qy * y2;
const yz2 = qy * z2;
const zz2 = qz * z2;
m3[0] = 1.0 - (yy2 + zz2);
m3[1] = xy2 + wz2;
m3[2] = xz2 - wy2;
m3[3] = xy2 - wz2;
m3[4] = 1.0 - (xx2 + zz2);
m3[5] = yz2 + wx2;
m3[6] = xz2 + wy2;
m3[7] = yz2 - wx2;
m3[8] = 1.0 - (xx2 + yy2);
}
function m4setRotQ(m4, q)
{
const qw = q[0];
const qx = q[1];
const qy = q[2];
const qz = q[3];
const x2 = 2.0 * qx;
const y2 = 2.0 * qy;
const z2 = 2.0 * qz;
const wx2 = qw * x2;
const wy2 = qw * y2;
const wz2 = qw * z2;
const xx2 = qx * x2;
const xy2 = qx * y2;
const xz2 = qx * z2;
const yy2 = qy * y2;
const yz2 = qy * z2;
const zz2 = qz * z2;
m4[0] = 1.0 - (yy2 + zz2);
m4[1] = xy2 + wz2;
m4[2] = xz2 - wy2;
m4[3] = 0.0;
m4[4] = xy2 - wz2;
m4[5] = 1.0 - (xx2 + zz2);
m4[6] = yz2 + wx2;
m4[7] = 0.0;
m4[8] = xz2 + wy2;
m4[9] = yz2 - wx2;
m4[10] = 1.0 - (xx2 + yy2);
m4[11] = 0.0;
m4[12] = 0.0;
m4[13] = 0.0;
m4[14] = 0.0;
m4[15] = 1.0;
}
const __m4worldtempPos = m4new();
const __m4worldtempRot = m4new();
const __m4worldtempScale = m4new();
const __m4worldtempOrigin = m4new();
const __m4worldtempR1 = m4new();
const __m4worldtempR2 = m4new();
function m4setWorld(m4, pos, rot, scale, origin)
{
m4setPos(__m4worldtempPos, pos);
m4setRotQ(__m4worldtempRot, rot);
m4setScaleV3(__m4worldtempScale, scale);
m4setInvPos(__m4worldtempOrigin, origin);
m4eqMultiply(__m4worldtempR1, __m4worldtempPos, __m4worldtempRot); m4eqMultiply(__m4worldtempR2, __m4worldtempR1, __m4worldtempScale); m4eqMultiply(m4, __m4worldtempR2, __m4worldtempOrigin);   }
const __quatViewtempInv = quatNew();
const __m4viewtempPos = m4new();
const __m4viewtempRot = m4new();
function m4setView(m4, pos, q)
{
quatEqInverse(__quatViewtempInv, q);
m4setInvPos(__m4viewtempPos, pos);
m4setRotQ(__m4viewtempRot, __quatViewtempInv);
m4eqMultiply(m4, __m4viewtempRot, __m4viewtempPos);
}
function m4setPerspective(m4, fovy, aspect, near, far)
{
m4setI(m4);
const ftan = 1.0 / Math.tan(0.5 * fovy);
m4[0] = ftan / aspect;
m4[5] = ftan;
m4[10] = (far + near) / (near - far);
m4[11] = -1.0;
m4[14] = 2.0 * far * near / (near - far);
m4[15] = 0.0;
}
function m4setOrtho(m4, left, right, bottom, top, near, far)
{
m4setI(m4);
const invLR = 1.0 / (left - right);
const invBT = 1.0 / (bottom - top);
const invNF = 1.0 / (near - far);
m4[0] = -2.0 * invLR;
m4[5] = -2.0 * invBT;
m4[10] = 2.0 * invNF;
m4[15] = 1.0;
m4[12] = (left + right) * invLR;
m4[13] = (top + bottom) * invBT;
m4[14] = (far + near) * invNF;
}
function quatNew()
{
const q = new Float32Array(4);
q[0] = 1.0;
return q;
}
function quatNewWXYZ(w, x, y, z)
{
const q = new Float32Array(4);
q[0] = w;
q[1] = x;
q[2] = y;
q[3] = z;
return q;
}
function quatNewDegXYZ(x, y, z)
{
const q = quatNew();
quatSetDegXYZ(q, x, y, z);
return q;
}
function quatSetI(q)
{
q[0] = 1.0;
q[1] = 0.0;
q[2] = 0.0;
q[3] = 0.0;
}
function quatSetQ(q, q2)
{
q[0] = q2[0];
q[1] = q2[1];
q[2] = q2[2];
q[3] = q2[3];
}
function quatSetDegXYZ(q, x, y, z)
{
const TORAD = (Math.PI/180.0);
quatSetRadXYZ(q, TORAD * x, TORAD * y, TORAD * z);
}
function quatSetRadXYZ(q, x, y, z)
{
const x2 = 0.5 * x;
const y2 = 0.5 * y;
const z2 = 0.5 * z;
const q1x = Math.sin(x2); const q1w = Math.cos(x2);
const q2y = Math.sin(y2); const q2w = Math.cos(y2);
const q3z = Math.sin(z2); const q3w = Math.cos(z2);
const q32w = q3w * q2w;
const q32x = -q3z * q2y;
const q32y = q3w * q2y;
const q32z = q3z * q2w;
q[0] = q32w * q1w - q32x * q1x;
q[1] = q32w * q1x + q32x * q1w;
q[2] = q32y * q1w + q32z * q1x;
q[3] = -q32y * q1x + q32z * q1w;
}
function quatSetRadX(q, x)
{
const x2 = 0.5 * x;
q[0] = Math.cos(x2);
q[1] = Math.sin(x2);
q[2] = 0.0;
q[3] = 0.0;
}
function quatEqInverse(q, q1)
{
const d = q1[0]*q1[0] + q1[1]*q1[1] + q1[2]*q1[2] + q1[3]*q1[3];
const dInv = 1.0 / (d + 1e-7);
q[0] = q1[0] * dInv;
q[1] = -q1[1] * dInv;
q[2] = -q1[2] * dInv;
q[3] = -q1[3] * dInv;
}
function quatEqMultiply(q, q1, q2)
{
const aw = q1[0];
const ax = q1[1];
const ay = q1[2];
const az = q1[3];
const bw = q2[0];
const bx = q2[1];
const by = q2[2];
const bz = q2[3];
q[0] = aw * bw - ax * bx - ay * by - az * bz;
q[1] = aw * bx + ax * bw + ay * bz - az * by;
q[2] = aw * by - ax * bz + ay * bw + az * bx;
q[3] = aw * bz + ax * by - ay * bx + az * bw;
}
function quatEqSlerp(q, q1, q2, alpha)
{
const aw = q1[0];
const ax = q1[1];
const ay = q1[2];
const az = q1[3];
const bw = q2[0];
const bx = q2[1];
const by = q2[2];
const bz = q2[3];
let sign = 1.0;
let cosOmega = aw * bw + ax * bx + ay * by + az * bz;
if (cosOmega < 0.0)
{
 sign = -1.0;
 cosOmega = -cosOmega;
}
let sf, ef;
if ((1.0 - cosOmega) > 1e-6)
{
 const omega = Math.acos(cosOmega);
 const sinOmega = Math.sin(omega);
 sf = Math.sin((1.0 - alpha) * omega) / sinOmega;
 ef = Math.sin(alpha * omega) / sinOmega;
}
else
{
 sf = 1.0 - alpha;
 ef = alpha;
}
q[0] = sf * sign * aw + ef * bw;
q[1] = sf * sign * ax + ef * bx;
q[2] = sf * sign * ay + ef * by;
q[3] = sf * sign * az + ef * bz;
}
function quatRotateDegX(q, x)
{
const TORAD = (Math.PI/180.0);
quatRotateRadX(q, x * TORAD);
}
function quatRotateDegY(q, y)
{
const TORAD = (Math.PI/180.0);
quatRotateRadY(q, y * TORAD);
}
function quatRotateDegZ(q, z)
{
const TORAD = (Math.PI/180.0);
quatRotateRadZ(q, z * TORAD);
}
function quatRotateRadX(q, x)
{
const q1w = q[0];
const q1x = q[1];
const q1y = q[2];
const q1z = q[3];
const x2 = 0.5 * x;
const q2w = Math.cos(x2);
const q2x = Math.sin(x2);
q[0] = q1w * q2w - q1x * q2x;
q[1] = q1w * q2x + q1x * q2w;
q[2] = q1y * q2w + q1z * q2x;
q[3] = -q1y * q2x + q1z * q2w;
}
function quatRotateRadY(q, y)
{
const q1w = q[0];
const q1x = q[1];
const q1y = q[2];
const q1z = q[3];
const y2 = 0.5 * y;
const q2w = Math.cos(y2);
const q2y = Math.sin(y2);
q[0] = q1w * q2w - q1y * q2y;
q[1] = q1x * q2w - q1z * q2y;
q[2] = q1w * q2y + q1y * q2w;
q[3] = q1x * q2y + q1z * q2w;
}
function quatRotateRadZ(q, z)
{
const q1w = q[0];
const q1x = q[1];
const q1y = q[2];
const q1z = q[3];
const z2 = 0.5 * z;
const q2w = Math.cos(z2);
const q2z = Math.sin(z2);
q[0] = q1w * q2w - q1z * q2z;
q[1] = q1x * q2w + q1y * q2z;
q[2] = -q1x * q2z + q1y * q2w;
q[3] = q1w * q2z + q1z * q2w;
}
function v3new()
{
return new Float32Array(3);
}
function v3newXYZ(x, y, z)
{
const result = new Float32Array(3);
result[0] = x;
result[1] = y;
result[2] = z;
return result;
}
function v3newV(v1)
{
return new Float32Array(v1);
}
function v3setXYZ(o, x, y, z)
{
o[0] = x;
o[1] = y;
o[2] = z;
}
function v3setV(o, v1)
{
o[0] = v1[0];
o[1] = v1[1];
o[2] = v1[2];
}
function v3setVA(o, va, voffs)
{
o[0] = va[voffs];
o[1] = va[voffs+1];
o[2] = va[voffs+2];
}
function va3setV(va, voffs, v1)
{
va[voffs] = v1[0];
va[voffs+1] = v1[1];
va[voffs+2] = v1[2];
}
function v3add(o, v1)
{
o[0] += v1[0];
o[1] += v1[1];
o[2] += v1[2];
}
function v3sub(o, v1)
{
o[0] -= v1[0];
o[1] -= v1[1];
o[2] -= v1[2];
}
function v3addScaled(o, v1, s)
{
o[0] += v1[0] * s;
o[1] += v1[1] * s;
o[2] += v1[2] * s;
}
function v3eqAdd(o, v1, v2)
{
o[0] = v1[0] + v2[0];
o[1] = v1[1] + v2[1];
o[2] = v1[2] + v2[2];
}
function v3eqSub(o, v1, v2)
{
o[0] = v1[0] - v2[0];
o[1] = v1[1] - v2[1];
o[2] = v1[2] - v2[2];
}
function v3scale(o, s)
{
o[0] *= s;
o[1] *= s;
o[2] *= s;
}
function v3eqScaled(o, v1, s)
{
o[0] = v1[0] * s;
o[1] = v1[1] * s;
o[2] = v1[2] * s;
}
function v3dot(v1, v2)
{
return (v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2]);
}
function v3eqCross(o, v1, v2)
{
o[0] = v1[1] * v2[2] - v1[2] * v2[1];
o[1] = v1[2] * v2[0] - v1[0] * v2[2];
o[2] = v1[0] * v2[1] - v1[1] * v2[0];
}
function v3len(v1)
{
return Math.sqrt(v1[0] * v1[0] + v1[1] * v1[1] + v1[2] * v1[2]);
}
function v3norm(o)
{
const len2 = o[0] * o[0] + o[1] * o[1] + o[2] * o[2];
const len = Math.sqrt(len2);
const invLen = 1.0 / (len + 1e-7);
o[0] *= invLen;
o[1] *= invLen;
o[2] *= invLen;
return len;
}
function v3eqTransformM3(o, v1, m3)
{
const vx = v1[0];
const vy = v1[1];
const vz = v1[2];
o[0] = vx * m3[0] + vy * m3[3] + vz * m3[6];
o[1] = vx * m3[1] + vy * m3[4] + vz * m3[7];
o[2] = vx * m3[2] + vy * m3[5] + vz * m3[8];
}
function v3eqTransformM4(o, v1, m4)
{
const vx = v1[0];
const vy = v1[1];
const vz = v1[2];
o[0] = vx * m4[0] + vy * m4[4] + vz * m4[8] + m4[12];
o[1] = vx * m4[1] + vy * m4[5] + vz * m4[9] + m4[13];
o[2] = vx * m4[2] + vy * m4[6] + vz * m4[10] + m4[14];
}
function va3transformM3(va, m3)
{
for (let vi3 = 0; vi3 < va.length; vi3 += 3)
{
 const vx = va[vi3];
 const vy = va[vi3+1];
 const vz = va[vi3+2];
 va[vi3] = vx * m3[0] + vy * m3[3] + vz * m3[6];
 va[vi3+1] = vx * m3[1] + vy * m3[4] + vz * m3[7];
 va[vi3+2] = vx * m3[2] + vy * m3[5] + vz * m3[8];
}
}
function va3transformM4(va, m4)
{
for (let vi3 = 0; vi3 < va.length; vi3 += 3)
{
 const vx = va[vi3];
 const vy = va[vi3+1];
 const vz = va[vi3+2];
 va[vi3] = vx * m4[0] + vy * m4[4] + vz * m4[8] + m4[12];
 va[vi3+1] = vx * m4[1] + vy * m4[5] + vz * m4[9] + m4[13];
 va[vi3+2] = vx * m4[2] + vy * m4[6] + vz * m4[10] + m4[14];
}
}
function v4new()
{
return new Float32Array(4);
}
function v4newXYZW(x, y, z, w)
{
const result = new Float32Array(4);
result[0] = x;
result[1] = y;
result[2] = z;
result[3] = w;
return result;
}
function v4setXYZW(o, x, y, z, w)
{
o[0] = x;
o[1] = y;
o[2] = z;
o[3] = w;
}
function v4setV(o, v1)
{
o[0] = v1[0];
o[1] = v1[1];
o[2] = v1[2];
o[3] = v1[3];
}
const v4newRGBA = v4newXYZW;
const v4setRGBA = v4setXYZW;
function props(values, defaults)
{
if (typeof values !== "object") return defaults;
for (let key in defaults)
{
 if (values[key] === undefined)
 {
  values[key] = defaults[key];
 }
}
return values;
}
class NetLogic
{
constructor()
{
  $Net = this;
 $Net.connected = false;
 $Net.clientId = -1;
 $Net.timeSync = 0.0;
 $Net.tickRate = 30.0;
 $Net.tickInterval = 1.0 / $Net.tickRate;
 $Net.ticker = 0.0;
 $Net.inEvents = [];
 $Net.outEvents = [];
 $Net.outDedupeIndex = {};
}
connect(addr)
{
 $Net.connected = true;
}
send(netEvent, dedupeKey)
{
 netEvent.time = $3D.curTimestep + $Net.timeSync;
 if (dedupeKey)
 {
  let dedupeIndex = $Net.outDedupeIndex[dedupeKey] || $Net.outEvents.length;
  $Net.outEvents[dedupeIndex] = netEvent;
  $Net.outDedupeIndex[dedupeKey] = dedupeIndex;
 }
 else
 {
  $Net.outEvents.push(netEvent);
 }
}
_recv(netEvent)
{
 netEvent.time -= $Net.timeSync;
 netEvent.dt = Math.max(netEvent.time - $3D.curTimestep, 0.0);
}
tick(dt)
{
 $Net.ticker += dt;
 if ($Net.ticker > $Net.tickInterval) 
 {
  $Net.ticker -= $Net.tickInterval;
  $Net._sendBatch();
 }
 $Net._recvBatch();
}
_sendBatch()
{
 if ($Net.connected)
 {
  let packet = 
  {
   client: $Net.clientId,
   timeSync: $Net.timeSync,
   events: $Net.outEvents
  };
  $Net.socket.send(packet);
 }
 $Net.outEvents = [];
 $Net.outDedupeIndex = {};
}
_recvBatch(netEvent)
{
 for (let netEvent of $Net.inEvents) 
 {
  $Logger.info("Received net event: " + JSON.stringify(netEvent));
  $Net._dispatch(netEvent);
 }
 $Net.inEvents = [];
}
}
new NetLogic();
class TankBaseSection extends SceneNode
{
constructor(sectionNum, builderState, neutralZone)
{
 super((neutralZone ? "NeutralZone_" : "BaseSection_") + sectionNum);
 this.sectionNum = sectionNum;
 this.builderState = builderState;
 this.isNeutral = neutralZone || false;
}
load()
{
 this.shader = Shader.create(CyberArenaShader);
 this.texture = TextureLoader.create("thin.png", $3D.gl.NEAREST);
  this.buildMesh(this.sectionNum, this.builderState);
 this.scene.asset(this.mesh);
 this.scene.asset(this.shader);
 this.scene.asset(this.texture);
}
addShapeToMesh(shape, namedArgs)
{
 const relative_uv = true;
 let vertices = shape.geometry.vertices.slice();
 let normals = shape.geometry.normals.slice();
 let uvs = shape.geometry.uvs.slice();
 const pos = namedArgs.pos || $3D.IDENTITY.origin;
 const rot = namedArgs.rot || $3D.IDENTITY.rotation;
 const scale = namedArgs.scale || $3D.IDENTITY.scale;
 const origin = namedArgs.origin || $3D.IDENTITY.origin;
 const exclude = namedArgs.exclude || [];
 const uvOffset = namedArgs.uvOffset || [0.0, 0.0];
  let worldTransform = m4new();
 let normalTransform = m3new();
 m4setWorld(worldTransform, pos, rot, scale, origin);
 m3setM4(normalTransform, worldTransform);
 const vcount = (vertices.length/3) | 0;
   va3transformM4(vertices, worldTransform);
 va3transformM3(normals, normalTransform);
 let tv3 = v3new();
 for (let n3 = 0; n3 < normals.length; n3 += 3) 
 {
  v3setVA(tv3, normals, n3);
  v3norm(tv3);
  va3setV(normals, n3, tv3);
   }
  const v_ = v3new();
 const n_ = v3new();
 for (let vi = 0; vi < vcount; vi++)
 {
  const i3 = (3 * vi) | 0;
  const i2 = (2 * vi) | 0;
  if (relative_uv) {
   v3setVA(v_, shape.geometry.vertices, i3);
   v3setVA(n_, shape.geometry.normals, i3);
   v_[0] = (v_[0]) * scale[0]; 
   v_[1] = (v_[1]) * scale[1]; 
   v_[2] = (v_[2]) * scale[2];
  } else {
   v3setVA(v_, vertices, i3);
   v3setVA(n_, normals, i3);
  }
  let u, v;
  if (Math.abs(n_[1]) > 0.2) {
   u = v_[0];
   v = v_[2];
  } else {
   u = (n_[2] * v_[0] - n_[0] * v_[2]);
   v = v_[1];
  }
  uvs[i2] = u * TankBase.UV_SCALE + TankBase.U_OFFSET + uvOffset[0];
  uvs[i2+1] = v * TankBase.UV_SCALE + TankBase.V_OFFSET + uvOffset[1];
 }
  if (shape.geometry.indices.length > 0) 
 {
  const indices = shape.geometry.indices;
  for (let ii = 0; ii < indices.length; ii++)
  {
   const vi = indices[ii];
   const vi2 = (2 * vi) | 0;
   const vi3 = (3 * vi) | 0;
   v3setXYZ(n_, shape.geometry.normals[vi3], shape.geometry.normals[vi3+1], shape.geometry.normals[vi3+2]);
   let skipFace = false;
   for (let skipNorm of exclude) 
   {
    if (v3dot(n_, skipNorm) > 0.7) 
    {
     skipFace = true;
     break;
    }
   }
   if (!skipFace) {
    this.mesh.geometry.vertices.push(vertices[vi3], vertices[vi3+1], vertices[vi3+2]);
    this.mesh.geometry.normals.push(normals[vi3], normals[vi3+1], normals[vi3+2]);
    this.mesh.geometry.uvs.push(uvs[vi2], uvs[vi2+1]);
   }
  }
 }
 else
 {
  const vertexCount = (vertices.length / 3) | 0;
  for (let vi = 0; vi < vertexCount; vi++)
  {
   const vi2 = (2 * vi) | 0;
   const vi3 = (3 * vi) | 0;
   v3setXYZ(n_, shape.geometry.normals[vi3], shape.geometry.normals[vi3+1], shape.geometry.normals[vi3+2]);
   let skipFace = false;
   for (let skipNorm of exclude) 
   {
    if (v3dot(n_, skipNorm) > 0.7) 
    {
     skipFace = true;
     break;
    }
   }
   if (!skipFace) {
    this.mesh.geometry.vertices.push(vertices[vi3], vertices[vi3+1], vertices[vi3+2]);
    this.mesh.geometry.normals.push(normals[vi3], normals[vi3+1], normals[vi3+2]);
    this.mesh.geometry.uvs.push(uvs[vi2], uvs[vi2+1]);
   }
  }
 }
}
buildMesh(sectionNum, state, neutralZone)
{
 const TOP = v3newXYZ(0.0, 1.0, 0.0);
 const BOTTOM = v3newXYZ(0.0, -1.0, 0.0);
 const RIGHT = v3newXYZ(1.0, 0.0, 0.0);
 const LEFT = v3newXYZ(-1.0, 0.0, 0.0);
 const FRONT = v3newXYZ(0.0, 0.0, 1.0);
 const BACK = v3newXYZ(0.0, 0.0, -1.0);
 this.mesh = new Mesh(this.name + "Mesh");
 if (sectionNum === 0)
 {
    const ngon = MeshGenerator.create(function (vertex, uv, x, z)
  {
   vertex[1] = 2.0 * (vertex[1] - 0.5);
  }, 
  {
   name: "TankArenaCenterFloor",
   nobuffer: true, nocache: false,
   method: MeshGenerator.METHOD_CYLINDER,
   smoothing: MeshGenerator.SMOOTHING_FLAT,
   xsteps: state.NUM_BASES, zsteps: 1
  });
    for (let f = 0; f < state.NUM_FLOORS; f++)
  {
   let exclusion = [LEFT, RIGHT, BACK, FRONT];
   if (f === 0) {
    exclusion.push(BOTTOM);
   }
   this.addShapeToMesh(ngon, {
    pos: v3newXYZ(0.0, state.FIXED_Y + f * state.CEILING_HEIGHT, 0.0),
    rot: quatNew(),     scale: v3newXYZ(state.RADIAL_SCALE, state.WALL_THICKNESS, state.RADIAL_SCALE),
    exclude: exclusion
   });
  }
 }
 else
 {
            const prism = MeshPrimitives.create(MeshPrimitives.CUBE);
  const wedge = MeshGenerator.create(function (vertex, uv, x, z)
  {
      vertex[0] *= 1.0002;
   vertex[1] *= 1.0002;
   vertex[2] *= 1.0002;
   vertex[1] -= 0.5;
  },
  {
   name: "TankArenaTriPrism",
   nobuffer: true, nocache: false,
   method: MeshGenerator.METHOD_CYLINDER,
   smoothing: MeshGenerator.SMOOTHING_FLAT,
   xsteps: 3, zsteps: 1
  })
  const sec = (sectionNum - 1);
  let ba = sec * state.STEP_ANGLE;
  const sin_ba = Math.sin(ba);
  const cos_ba = Math.cos(ba);
  let bx = (state.RADIAL_DIST + 0.5 * state.BASE_SIZE) * sin_ba;
  let bz = (state.RADIAL_DIST + 0.5 * state.BASE_SIZE) * cos_ba;
  if (!this.isNeutral)
  {
      for (let f = 0; f <= state.NUM_FLOORS; f++)
   {
    let exclusion = [LEFT, RIGHT, BACK];
    if (f === 0) {
     exclusion.push(BOTTOM);
    }
    if (f < state.NUM_FLOORS) {
     exclusion.push(FRONT);
    }
        this.addShapeToMesh(prism, {
     pos: v3newXYZ(bx, state.FIXED_Y + f * state.CEILING_HEIGHT, bz),
     rot: quatNewDegXYZ(0.0, ba * $3D.TO_DEG, 0.0),
     scale: v3newXYZ(0.5 * state.BASE_SIZE, state.WALL_THICKNESS, 0.5 * state.BASE_SIZE),
     exclude: exclusion
    });
   }
  }
    if (!this.isNeutral)
  {
      for (let f = 0; f < state.NUM_FLOORS; f++)
   {
    let wa = ba + Math.PI;
    let wy = (f + 0.5) * state.CEILING_HEIGHT;
    let doorx = bx + (0.5 * state.BASE_SIZE - 0.5 * state.WALL_THICKNESS) * Math.sin(wa);
    let doorz = bz + (0.5 * state.BASE_SIZE - 0.5 * state.WALL_THICKNESS) * Math.cos(wa);
        for (let d = -1; d <= 1; d += 2)
    {
      let da = ba + (1 + d * 0.5) * Math.PI;
     let wx = doorx + 0.5 * (state.BASE_SIZE - state.DOOR_SIZE) * Math.sin(da);
     let wz = doorz + 0.5 * (state.BASE_SIZE - state.DOOR_SIZE) * Math.cos(da);
     let exclusion = [FRONT, BACK];
     if (d < 0) {
      exclusion.push(LEFT);
     }
     else
     {
      exclusion.push(RIGHT);
     }
          this.addShapeToMesh(prism, {
      pos: v3newXYZ(wx, wy, wz),
      rot: quatNewDegXYZ(90.0, wa * $3D.TO_DEG, 0.0),
      scale: v3newXYZ(
       0.5 * state.DOOR_SIZE, 
       state.WALL_THICKNESS, 
       0.5 * state.CEILING_HEIGHT),
      exclude: exclusion,
      uvOffset: [(d < 0) ? 0.25 : 0.75, 0.50]
     });
    }
            this.addShapeToMesh(prism, {
     pos: v3newXYZ(doorx, wy + 0.250 * state.CEILING_HEIGHT, doorz),
     rot: quatNewDegXYZ(270.0, ba * $3D.TO_DEG, 0.0),
     scale: v3newXYZ(
      (0.5 * state.BASE_SIZE - state.DOOR_SIZE), 
      state.WALL_THICKNESS, 
      0.5 * 0.5 * state.CEILING_HEIGHT),
     exclude: [FRONT, LEFT, RIGHT],
     uvOffset: [0.50, 0.758]
    });
   }
  }
  if (!this.isNeutral)
  {
      for (let f = 0; f < state.NUM_FLOORS; f++)
   {
    for (let r = 0; r < 2; r++)
    {
     let ra = ba + r * Math.PI;
     const dcenter = (0.5 * state.BASE_SIZE + 0.5 * state.RAMP_AXIAL_LENGTH + 
      r * 0.460 * state.WALL_THICKNESS - (1-r) * 0.460 * state.WALL_THICKNESS);
     let rx = bx + dcenter * sin_ba;
     let ry = state.FIXED_Y + 0.5 * state.SPLIT_HEIGHT + 2.0 * r * 0.5 * state.SPLIT_HEIGHT - 0.06;
     let rz = bz + dcenter * cos_ba;
     rx += (0.5 * state.RAMP_WIDTH) * Math.sin(ra + Math.PI / 2.0);
     rz += (0.5 * state.RAMP_WIDTH) * Math.cos(ra + Math.PI / 2.0);
     let excluded = [FRONT, BACK, RIGHT];
     if (f === 0 && r === 0) {
      excluded.push(LEFT);
     }
          this.addShapeToMesh(prism, {
      pos: v3newXYZ(rx, ry + f * state.CEILING_HEIGHT, rz),
      rot: quatNewDegXYZ(state.RAMP_ANGLE, ra * $3D.TO_DEG, 0.0),
      scale: v3newXYZ(0.5 * state.RAMP_WIDTH, state.WALL_THICKNESS, 0.5 * state.RAMP_LENGTH + 0.33),
      exclude: excluded,
      uvOffset: [0.5, 0.0]
     });
     if (f === 0 && r === 0)
     {
      this.addShapeToMesh(prism, {
       pos: v3newXYZ(
        rx + 1.0 * state.RAMP_WIDTH * Math.sin(ra + 1.500 * Math.PI), 
        ry + f * state.CEILING_HEIGHT, 
        rz + 1.0 * state.RAMP_WIDTH * Math.cos(ra + 1.500 * Math.PI)),
       rot: quatNewDegXYZ(state.RAMP_ANGLE, ra * $3D.TO_DEG, 0.0),
       scale: v3newXYZ(0.5 * state.RAMP_WIDTH, state.WALL_THICKNESS, 0.5 * state.RAMP_LENGTH + 0.33),
       exclude: [FRONT, BACK, LEFT, RIGHT],
       uvOffset: [0.5, 0.0]
      });
     }
    }
    const dcenter = (0.5 * state.LANDING_DEPTH + 0.5 * state.BASE_SIZE + 1.0 * state.RAMP_AXIAL_LENGTH + 0.005);
    let lx = bx + dcenter * sin_ba;
    let ly = state.FIXED_Y + f * state.CEILING_HEIGHT + state.SPLIT_HEIGHT + 0.02;
    let lz = bz + dcenter * cos_ba;
        this.addShapeToMesh(prism, {
     pos: v3newXYZ(lx, ly, lz),
     rot: quatNewDegXYZ(0.0, ba * $3D.TO_DEG, 0.0),
     scale: v3newXYZ(0.5 * state.BASE_SIZE, state.WALL_THICKNESS, 0.5 * state.LANDING_DEPTH),
     exclude: [FRONT, BACK, LEFT, RIGHT]
    });
   }
  }
  if (this.isNeutral)
  {
      let odist = state.RADIAL_DIST + 1.0 * state.BASE_SIZE + 
    1.0 * state.LANDING_DEPTH + 1.0 * state.RAMP_AXIAL_LENGTH;
   let boundary_width = 2.0 * odist * Math.tan(0.5 * state.STEP_ANGLE);
   let ox = odist * sin_ba;
   let oz = odist * cos_ba;
      this.addShapeToMesh(prism, {
    pos: v3newXYZ(ox, 0.5 * state.BOUNDARY_HEIGHT, oz),
    rot: quatNewDegXYZ(90.0, ba * $3D.TO_DEG, 0.0),
    scale: v3newXYZ(0.5 * boundary_width, state.WALL_THICKNESS, state.BOUNDARY_HEIGHT * 0.5),
    exclude: [FRONT, BACK, LEFT, RIGHT, TOP]
   });
                        let hypo = (1.0 * state.BASE_SIZE + 1.0 * state.RAMP_AXIAL_LENGTH + 1.0 * state.LANDING_DEPTH + 1.0 * state.WALL_THICKNESS);
   let opp = 2.0 * Math.sin(0.5 * state.STEP_ANGLE) * hypo;
   let adj = 1.0 * Math.cos(0.5 * state.STEP_ANGLE) * hypo;
   let wedgeScaleX = 0.5 * opp;
   let wedgeScaleZ = adj;
   let wedgeAngle = ba + 0.5 * state.STEP_ANGLE;
   let wedgeX = state.RADIAL_SCALE * Math.sin(wedgeAngle);
   let wedgeHeight = state.NUM_FLOORS * state.CEILING_HEIGHT + 2.0 * state.WALL_THICKNESS;
   let wedgeY = state.NUM_FLOORS * state.CEILING_HEIGHT - 0.5 * wedgeHeight;
   let wedgeZ = state.RADIAL_SCALE * Math.cos(wedgeAngle);
      this.addShapeToMesh(wedge, {
    pos: v3newXYZ(wedgeX, wedgeY, wedgeZ),
    rot: quatNewDegXYZ(0.0, wedgeAngle * $3D.TO_DEG, 0.0),
    scale: v3newXYZ(wedgeScaleX / state.SQRT3_2, wedgeHeight, wedgeScaleZ / 1.5),
    origin: v3newXYZ(0.0, 0.0, -1.0),
    exclude: [BOTTOM]
   });
      let fardist = odist / Math.cos(0.5 * state.STEP_ANGLE);
   wedgeScaleZ = fardist - wedgeScaleZ - state.RADIAL_SCALE;    wedgeX = Math.sin(wedgeAngle) * fardist;    wedgeZ = Math.cos(wedgeAngle) * fardist; 
      this.addShapeToMesh(wedge, {
    pos: v3newXYZ(wedgeX, wedgeY, wedgeZ),
    rot: quatNewDegXYZ(0.0, wedgeAngle * $3D.TO_DEG + 180.0, 0.0),
    scale: v3newXYZ(wedgeScaleX / state.SQRT3_2, wedgeHeight, wedgeScaleZ / 1.5),
    origin: v3newXYZ(0.0, 0.0, -1.0),
    exclude: [BOTTOM]
   });
  }
 }
 this.mesh.buffer();
}
}
class TankBase extends SceneNode
{
constructor()
{
 super();
 let builderState = this.getBuildState();
 let centerSection = new TankBaseSection(0, builderState, false);
 this.addChild(centerSection);
 v4setV(centerSection.color, CyberTeam.BOUNDARY_COLOR);
 for (let i = 1; i <= TankBase.NUM_BASES; i++)
 {
  let baseSection = new TankBaseSection(i, builderState);
  this.addChild(baseSection);
  v4setV(baseSection.color, CyberTeam.getColorForTeam(i-1));
  let neutralSection = new TankBaseSection(i, builderState, true);
  this.addChild(neutralSection);
  v4setV(neutralSection.color, CyberTeam.NEUTRAL_COLOR);
 }
  }
load()
{
 let transform = m4new();
 m4setPos(transform, v3newXYZ(0.0, -0.5, 0.0));
 this.mesh = MeshLoader.create("cube.obj", {
  cacheKey: "CyberRectPrism",
  transform: transform
 });
 this.shader = Shader.create(CyberArenaShader);
    }
getBuildState()
{
 let state = 
 {
  NUM_BASES: TankBase.NUM_BASES,
  BASE_SIZE: TankBase.BASE_SIZE,
  NUM_FLOORS: TankBase.NUM_FLOORS,
  BOUNDARY_HEIGHT: 200.0,
  WALL_THICKNESS: 0.5,
  RAMP_ANGLE: -14.4775,
  SQRT2: Math.sqrt(2.000),   SQRT3_2: 0.5000 * Math.sqrt(3.000),   Z_NUDGE: 0.0,
 }
 state.DOOR_SIZE = 0.25 * state.BASE_SIZE;
 state.STEP_ANGLE = 2.0 * Math.PI / state.NUM_BASES;
 state.RADIAL_DIST = (0.5 * state.BASE_SIZE) / Math.tan(0.5 * state.STEP_ANGLE);
 state.CEILING_HEIGHT = TankBase.LEVEL_HEIGHT;
 state.SPLIT_HEIGHT = 0.5 * state.CEILING_HEIGHT;
 state.LANDING_DEPTH = state.BASE_SIZE / 3.0;
 state.RAMP_LENGTH = state.BASE_SIZE;
 state.RAMP_WIDTH = 0.5 * state.BASE_SIZE;
 state.RAMP_AXIAL_LENGTH = state.RAMP_LENGTH * Math.cos(state.RAMP_ANGLE * $3D.TO_RAD);
 state.RADIAL_SCALE = (0.5 * state.BASE_SIZE) / Math.sin(0.5 * state.STEP_ANGLE);
 state.FIXED_Y = -0.5 * state.WALL_THICKNESS;
  return state;
}
draw()
{
 this.shader.uniforms.pulse.value = 0.35 * (1.0 + Math.sin(6.28 * this.scene.pulse));
 super.drawChildren();
}
}
TankBase.NUM_BASES = 6;
TankBase.BASE_SIZE = 60.0;
TankBase.LEVEL_HEIGHT = 0.5 * TankBase.BASE_SIZE;
TankBase.NUM_FLOORS = 2; TankBase.UV_SCALE = 0.1;
TankBase.U_OFFSET = 0.0;
TankBase.V_OFFSET = 0.0;
class BulletFactory extends SceneNode
{
constructor()
{
 super();
 v3setXYZ(this.origin, 0.0, 0.0, 0.0);
 v3setXYZ(this.scale, 1.0, 1.0, 1.0);
 quatSetI(this.rot);
 this.time = 0.0;
 this.bullets = [];
 }
load()
{
 this.mesh = this.scene.asset(MeshLoader.create("bullet.obj", 
 {
  cacheKey: "CyberBullet",
  transform: this._cubeToBulletTransform()
 }));
 this.shader = this.scene.asset(Shader.create(Shader));
   }
_cubeToBulletTransform()
{
 let transform = m4new();
 m4setScaleV3(transform, v3newXYZ(0.05, 0.05, 0.45));
 return transform;
}
createBullet(startPos, offset, inMat3, team)
{
 let lifetime = 5.0;
 let endTime = this.time + lifetime;
 let pos = v3newV(startPos);
 v3add(pos, offset);
  let _mat3 = m3new();
 m3setM3(_mat3, inMat3);
  let vel = v3newXYZ(0.0, 0.0, -1.0);
 v3scale(vel, BulletFactory.BULLET_SPEED);
 v3eqTransformM3(vel, vel, _mat3);
  let endPos = v3new();
 v3setV(endPos, pos);
 v3addScaled(endPos, vel, lifetime);
 let bullet = {
  team: team,
  endTime: endTime,
  pos: pos,
  mat3: _mat3,
  vel: vel,
  endPos: endPos
 };
 this.bullets.push(bullet);
 return bullet;
 }
update(dt)
{
 this.time += dt;
 for (let i = 0; i < this.bullets.length; i++) 
 {
  let bullet = this.bullets[i];
  if (this.time >= bullet.endTime)
  {
      this.bullets.splice(i--, 1);
     }
  else
  {
   v3addScaled(bullet.pos, bullet.vel, dt);
  }
 }
 super.update(dt);
}
draw()
{
  for (let i = 0; i < this.bullets.length; i++)
 {
  let bullet = this.bullets[i];
  m4setM3Pos(this.mat4, bullet.mat3, bullet.pos);
        let bulletColor = CyberTeam.getColorForTeam(bullet.team);
  v4setV(this.shader.uniforms.color.value, bulletColor);
    this.mesh.draw(this.mat4, this.shader);
 }
}
}
BulletFactory.BULLET_SPEED = 40.0;
class PowerUp extends SceneNode
{
constructor()
{
 super();
}
}
PowerUp.NONE = "none";
PowerUp.BOOST = "speed";
PowerUp.SHIELD = "shield";
PowerUp.RAPID = "rapid";
PowerUp.STEALTH = "ghost";
PowerUp.WALKER = "mech";
PowerUp.PLANE = "plane";
class TankArenaScene extends Scene
{
constructor()
{
 super();
 this.pulse = 0.0;
 this.pulseSpeed = 0.2;
 this.arena = new TankBase();
  this.playerTank = new PlayerTank("Player1");
 v3setXYZ(this.playerTank.scale, 1.0, 1.0, 1.0);
 v3setXYZ(this.playerTank.pos, 0.0, TankBase.LEVEL_HEIGHT * (TankBase.NUM_FLOORS - 1) + 0.5, 0.0);
 this.bulletFactory = new BulletFactory();
 this.sceneCamera = new CyberCamera();
 this.sceneCamera.setTarget(this.playerTank, this.playerTank.hull, 12.0, -20.0, true);
   this.worldRoot.addChild(this.arena);
 this.worldRoot.addChild(this.playerTank);
 this.worldRoot.addChild(this.bulletFactory);
 this.simRoot.addChild(this.sceneCamera);
 if ($Input.deviceSupportsTouch()) {
  this.uxRoot.addChild(new MobileOverlay());
 }
 }
load()
{
 super.load();
}
start()
{
 super.start();
}
update(dt)
{
 this.pulse += this.pulseSpeed * dt;
 super.update(dt);
}
draw()
{
 super.draw();
}
}

const CYBER_TANK_VERTEX_SHADER = `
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
}`;

const CYBER_TANK_FRAGMENT_SHADER = `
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
}`;
class CyberTankShader extends Shader 
{
constructor(name)
{
 super(name);
 this.vertexShaderSource = CYBER_TANK_VERTEX_SHADER;
 this.fragmentShaderSource = CYBER_TANK_FRAGMENT_SHADER;
 this.addAttribute("uv", "aTexCoord");
 this.addAttribute("normal", "aNormal");
 this.addUniform("texture", "uSampler", "1i", 0);
}
}

const CYBER_ARENA_VERTEX_SHADER = `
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
`;

const CYBER_ARENA_FRAGMENT_SHADER = `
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
`;
class CyberArenaShader extends Shader 
{
constructor(name)
{
 super(name);
 this.vertexShaderSource = CYBER_ARENA_VERTEX_SHADER;
 this.fragmentShaderSource = CYBER_ARENA_FRAGMENT_SHADER;
 this.addAttribute("uv", "aTexCoord");
 this.addAttribute("normal", "aNormal");
 this.addUniform("texture", "uSampler", "1i", 0);
 this.addUniform("pulse", "uPulse", "1f", 0.0);
}
}
class CyberTank extends SceneNode
{
constructor(name)
{
 super(name);
 v3setXYZ(this.scale, 1.0, 1.0, 1.0);
 this.zoom = 1.0;
 this.mat3 = m3new();
 this.accel = v3new();
 this.rotv = 0.0;
 this.walkerPitch = 0.0;
 this.team = 0;
 this.health = CyberTank.STARTING_HEALTH;
 this.shootDelay = 0.0;
 this.thrust = CyberTank.BASE_THRUST;
 this.drag = CyberTank.BASE_DRAG;
 this.walkerAnimTime = 0.0;
  this.maxSpeed = 100.0;
 this.maxSpeedSqr = (this.maxSpeed * this.maxSpeed);
  this.hull = new SceneNode("CyberHull");
 this.hull.relative = true;
 this.hull.visible = true;
 this.addChild(this.hull);
  this.bubble = new SceneNode("ShieldBubble")
  this.bubble.visible = false;
 v3setXYZ(this.bubble.origin, 0.0, -0.2, 0.0);
 v3setXYZ(this.bubble.scale, 1.8, 1.8, 1.8);
 v3setXYZ(this.bubble.pos, 0.0, 0.0, 0.0);
  this.wing = new SceneNode("CyberWing");
 this.wing.relative = true;
 this.wing.visible = false;
 v3setXYZ(this.wing.origin, 0.0, 0.0, 0.0);
 v3setXYZ(this.wing.scale, 6.0, 0.10, 0.5);
 v3setXYZ(this.wing.pos, 0.0, 0.5, 0.0);
 this.addChild(this.wing);
 this.rotor1 = new SceneNode("CyberRotor1");
 this.rotor1.relative = true;
 this.rotor1.visible = false;
 v3setXYZ(this.rotor1.origin, 0.0, 0.0, 0.0);
 v3setXYZ(this.rotor1.scale, 1.5, 0.15, 0.025);
 v3setXYZ(this.rotor1.pos, -6.0, 0.5, -0.50);
 this.addChild(this.rotor1);
 this.rotor2 = new SceneNode("CyberRotor2");
 this.rotor2.relative = true;
 this.rotor2.visible = false;
 v3setXYZ(this.rotor2.origin, 0.0, 0.0, 0.0);
 v3setXYZ(this.rotor2.scale, 1.5, 0.15, 0.025);
 v3setXYZ(this.rotor2.pos, 6.0, 0.5, -0.50);
 this.addChild(this.rotor2);
  this.walkerBase = new SceneNode("CyberHullBase");
 this.walkerBase.relative = true;
 this.walkerBase.visible = false;
 v3setXYZ(this.walkerBase.origin, 0.0, 0.0, 0.0);
 v3setXYZ(this.walkerBase.scale, 0.8, 0.2, 1.0);
 v3setXYZ(this.walkerBase.pos, 0.0, -0.2, 0.0);
 this.hull.addChild(this.walkerBase);
 this.leg1a = new SceneNode("CyberLeg1A");
 this.leg1b = new SceneNode("CyberLeg1B");
 this.leg1b.relative = this.leg1a.relative = true;
 this.leg1b.visible = this.leg1a.visible = false;
 v3setXYZ(this.leg1a.origin, 0.0, 1.0, 0.0);
 v3setXYZ(this.leg1b.origin, 0.0, -1.0, 0.0);
 v3setXYZ(this.leg1a.scale, 0.15, 0.6, 0.2);
 v3setXYZ(this.leg1b.scale, 0.15, 0.6, 0.2);
 v3setXYZ(this.leg1a.pos, -1.0, -0.1, 0.0);
 v3setXYZ(this.leg1b.pos, -1.0, -2.5, 0.0);
 this.addChild(this.leg1a);
 this.addChild(this.leg1b);
 this.foot1 = new SceneNode("CyberFoot1");
 this.foot1.relative = true;
 this.foot1.visible = false;
 v3setXYZ(this.foot1.origin, 0.0, 1.0, 0.70);
 v3setXYZ(this.foot1.scale, 0.20, 0.10, 0.4);
 v3setXYZ(this.foot1.pos, -1.0, -2.5, 0.0);
 this.addChild(this.foot1);
 this.leg2a = new SceneNode("CyberLeg2A");
 this.leg2b = new SceneNode("CyberLeg2B");
 this.leg2b.relative = this.leg2a.relative = true;
 this.leg2b.visible = this.leg2a.visible = false;
 v3setXYZ(this.leg2a.origin, 0.0, 1.0, 0.0);
 v3setXYZ(this.leg2b.origin, 0.0, -1.0, 0.0);
 v3setXYZ(this.leg2a.scale, 0.15, 0.6, 0.2);
 v3setXYZ(this.leg2b.scale, 0.15, 0.6, 0.2);
 v3setXYZ(this.leg2a.pos, 1.0, -0.1, 0.0);
 v3setXYZ(this.leg2b.pos, 1.0, -2.5, 0.0);
 this.addChild(this.leg2a);
 this.addChild(this.leg2b);
 this.foot2 = new SceneNode("CyberFoot2");
 this.foot2.relative = true;
 this.foot2.visible = false;
 v3setXYZ(this.foot2.origin, 0.0, 1.0, 0.70);
 v3setXYZ(this.foot2.scale, 0.20, 0.10, 0.4);
 v3setXYZ(this.foot2.pos, 1.0, -2.5, 0.0);
 this.addChild(this.foot2);
 this.powerUpTime = 0.0;
 this.powerUp = PowerUp.NONE;
}
hullTransform()
{
 let transform = m4new();
 let transformRot = quatNew();
 quatSetI(transformRot);
 quatRotateDegY(transformRot, -90.0);
 m4setRotQ(transform, transformRot);
 return transform;
}
load()
{
 this.scene.blendRoot.addChild(this.bubble);
 this.texture = TextureLoader.create("thick.png", $3D.gl.NEAREST);
 this.shader = Shader.create(TextureShader);
 v4setV(this.color, CyberTeam.getColorForTeam(this.team));
 let boxModel = MeshPrimitives.create(MeshPrimitives.CUBE);
 let _this = this;
 this.walk((child) => {
  child.mesh = boxModel;
  child.shader = _this.shader;
  child.texture = _this.texture;
  v4setV(child.color, _this.color);
 }, DEFAULT, true);
 this.bubble.mesh = MeshGenerator.create(function(){}, {
  name: "CyberShieldBubble",
  method: MeshGenerator.METHOD_SPHERE,
  subdivisions: 1
 });
  this.bubble.mesh.wireframe = true;
 this.bubble.shader = Shader.create(Shader);
 this.bubble.texture = null;
 this.hull.mesh = MeshLoader.create("tank.obj", {
  cacheKey: "CyberTank",
  transform: this.hullTransform()
 });
 this.scene.asset(this.hull.mesh);
 this.scene.asset(this.shader);
 this.scene.asset(this.texture);
 this.scene.asset(boxModel);
 this.scene.asset(this.bubble.mesh);
 this.scene.asset(this.bubble.shader);
 }
get powerUp()
{
 return this._powerUp;
}
set powerUp(ability)
{
 const prevAbility = this._powerUp;
 if (ability !== prevAbility)
 {
  if (prevAbility === PowerUp.PLANE)
  {
   this.wing.visible = false;
   this.rotor1.visible = false;
   this.rotor2.visible = false;
   this.thrust = CyberTank.BASE_THRUST;
  }
  else if (prevAbility === PowerUp.WALKER)
  {
   this.walkerBase.visible = false;
   this.leg1b.visible = this.leg1a.visible = false;
   this.leg2b.visible = this.leg2a.visible = false;
   this.foot2.visible = this.foot1.visible = false;
   v3setXYZ(this.origin, 0.0, 0.0, 0.0);
         quatSetI(this.hull.rot);
   this.thrust = CyberTank.BASE_THRUST;
   this.drag = CyberTank.BASE_DRAG;
   this.zoom = 1.0;
  }
  else if (prevAbility === PowerUp.BOOST)
  {
   this.thrust = CyberTank.BASE_THRUST;
  }
  else if (prevAbility === PowerUp.SHIELD)
  {
   this.bubble.visible = false;
   if (this.health > CyberTank.STARTING_HEALTH) 
   {
    this.health = CyberTank.STARTING_HEALTH;
   }
  }
  else if (prevAbility === PowerUp.STEALTH)
  {
   this.hull.mesh.wireframe = false;
  }
  this._powerUp = ability;
  if (ability === PowerUp.PLANE)
  {
   this.wing.visible = true;
   this.rotor1.visible = true;
   this.rotor2.visible = true;
   this.thrust = CyberTank.PLANE_THRUST;
  }
  else if (ability === PowerUp.WALKER)
  {
   this.walkerAnimTime = 0.0;
   this.walkerPitch = 0.0;
   this.walkerBase.visible = true;
   this.leg1b.visible = this.leg1a.visible = true;
   this.leg2b.visible = this.leg2a.visible = true;
   this.foot2.visible = this.foot1.visible = true;
   v3setXYZ(this.origin, 0.0, -2.5, 0.0);
         this.thrust = CyberTank.MECH_THRUST;
   this.drag = CyberTank.MECH_DRAG;
   this.zoom = 0.5;
  }
  else if (ability === PowerUp.SHIELD)
  {
   this.bubble.visible = true;
   this.health += CyberTank.SHIELD_HEALTH;
  }
  else if (ability === PowerUp.STEALTH)
  {
   this.hull.mesh.wireframe = true;
   this.powerUpTime = CyberTank.STEALTH_TIME;
  }
  else if (ability === PowerUp.BOOST)
  {
   this.thrust = CyberTank.BOOST_THRUST;
   this.powerUpTime = CyberTank.BOOST_TIME;
  }
  else if (ability === PowerUp.RAPID)
  {
   this.powerUpTime = CyberTank.RAPID_TIME;
  }
 }
}
update(dt)
{
   v3addScaled(this.pos, this.vel, dt);
 v3addScaled(this.vel, this.accel, dt);
 v3addScaled(this.vel, this.vel, -this.drag * dt);
 quatRotateRadY(this.rot, this.rotv * dt);
 if (this.powerUp === PowerUp.PLANE)
 {
  let speed = v3len(this.vel) * dt;
  quatRotateRadZ(this.rotor1.rot, speed);
  quatRotateRadZ(this.rotor2.rot, -speed);
 }
 else if (this.powerUp === PowerUp.WALKER)
 {
  let speed = v3len(this.vel);   let walkFloat = 2.0 * this.walkerAnimTime - ((2.0 * this.walkerAnimTime) | 0);
  if (speed > 0.005 || (walkFloat > 0.08 && walkFloat < 0.92))
  {
   this.walkerAnimTime += dt;
   let a1 = 0.34 * (1 + Math.sin(6.283 * this.walkerAnimTime));
   let a2 = 0.34 * (1 + Math.sin(6.283 * (this.walkerAnimTime + 0.5)));
   let z1 = 0.70 * Math.sin(a1);
   let z2 = 0.70 * Math.sin(a2);
   quatSetRadX(this.leg1a.rot, a1);
   quatSetRadX(this.leg1b.rot, -0.20 * a1 - 0.05);
   quatSetRadX(this.foot1.rot, -0.20 * a1 - 0.05);
   quatSetRadX(this.leg2a.rot, a2);
   quatSetRadX(this.leg2b.rot, -0.20 * a2 - 0.05);
   quatSetRadX(this.foot2.rot, -0.20 * a2 - 0.05);
   v3setXYZ(this.leg1b.pos, -1.0, -2.5 + 0.8 * z1, -z1);
   v3setXYZ(this.foot1.pos, -1.0, -2.5 + 0.8 * z1, -z1);
   v3setXYZ(this.leg2b.pos, 1.0, -2.5 + 0.8 * z2, -z2);
   v3setXYZ(this.foot2.pos, 1.0, -2.5 + 0.8 * z2, -z2);
  }
  else
  {
   quatSetI(this.leg1a.rot);
   quatSetI(this.leg1b.rot);
   quatSetI(this.foot1.rot);
   quatSetI(this.leg2a.rot);
   quatSetI(this.leg2b.rot);
   quatSetI(this.foot2.rot);
   v3setXYZ(this.leg1b.pos, -1.0, -2.5, 0.0);
   v3setXYZ(this.foot1.pos, -1.0, -2.5, 0.0);
   v3setXYZ(this.leg2b.pos, 1.0, -2.5, 0.0);
   v3setXYZ(this.foot2.pos, 1.0, -2.5, 0.0);
  }
 }
 else if (this.powerUp === PowerUp.SHIELD)
 {
  this.bubble.color[3] = 0.20;
  v3setV(this.bubble.pos, this.pos);
  quatSetQ(this.bubble.rot, this.rot);
  if (this.health <= CyberTank.STARTING_HEALTH)
  {
   this.powerUp = PowerUp.NONE;
  }
 }
 else if (this.powerUp === PowerUp.BOOST
  || this.powerUp === PowerUp.RAPID 
  || this.powerUp === PowerUp.STEALTH)
 {
  if (this.powerUp === PowerUp.STEALTH)
  {
  }
  this.powerUpTime -= dt;
  if (this.powerUpTime <= 0.0) 
  {
   this.powerUp = PowerUp.NONE;
  }
 }
 super.update(dt);
}
}
CyberTank.SHOOT_TIME = 0.25;
CyberTank.RAPID_FIRE_TIME = 0.10;
CyberTank.BASE_THRUST = 35.0;
CyberTank.PLANE_THRUST = 40.0;
CyberTank.MECH_THRUST = 20.0;
CyberTank.BOOST_THRUST = 70.0;
CyberTank.BASE_DRAG = 2.0;
CyberTank.MECH_DRAG = 4.0;
CyberTank.STARTING_HEALTH = 5;
CyberTank.SHIELD_HEALTH = 4;
CyberTank.STEALTH_TIME = 15.0;
CyberTank.BOOST_TIME = 10.0;
CyberTank.RAPID_TIME = 8.0;
class PlayerTank extends CyberTank
{
constructor(name)
{
 super(name);
 this.team = 1;
 this.currentCannon = 0;
 this.bulletOffset = v3new();
 this.bulletMat3 = m3new();
}
update(dt)
{
 this.rotv = 0.0;
 v3setXYZ(this.accel, 0.0, 0.0, 0.0);
  if ($Input.keysHeld([$Input.CONSTANTS.K_UP, $Input.CONSTANTS.K_W]))
 {
  this.accel[2] -= 1.0;
 }
 if ($Input.keysHeld([$Input.CONSTANTS.K_DOWN, $Input.CONSTANTS.K_S]))
 {
  this.accel[2] += 1.0;
 }
 if ($Input.keysHeld([$Input.CONSTANTS.K_LEFT, $Input.CONSTANTS.K_A]))
 {
  this.rotv += 2.0;
 }
 if ($Input.keysHeld([$Input.CONSTANTS.K_RIGHT, $Input.CONSTANTS.K_D]))
 {
  this.rotv -= 2.0;
 }
    let touchJoy = $Input.touchRegionPosition($Input.CONSTANTS.V_JOYSTICK);
 let joyDist2 = touchJoy[0] * touchJoy[0] + touchJoy[1]*touchJoy[1];
 if (joyDist2 > 0.332)
 {
  this.rotv = -2.0 * touchJoy[0];
  this.accel[2] = touchJoy[1];
 }
 if (this.powerUp === PowerUp.WALKER)
 {
  if ($Input.keysHeld([
    $Input.CONSTANTS.K_SHIFT,
    $Input.CONSTANTS.K_LSHIFT,
    $Input.CONSTANTS.K_RSHIFT])
   || $Input.touchRegionHeld($Input.CONSTANTS.V_BUTTON2))
  {
   let panning = this.accel[2];
   this.walkerPitch -= panning * dt; 
   if (this.walkerPitch > 0.70) this.walkerPitch = 0.70;
   if (this.walkerPitch < -0.50) this.walkerPitch = -0.50
   quatSetRadX(this.hull.rot, this.walkerPitch);
   this.accel[2] = 0.0;
  }
 }
 if (this.accel[2] > 0.0) 
 {
  this.accel[2] *= 0.46;
 }
 m3setM4(this.mat3, this.mat4);
 v3scale(this.accel, this.thrust);
 v3eqTransformM3(this.accel, this.accel, this.mat3);
 super.update(dt);
 $Net.send({
  type: "tank",
  team: this.team,
  power: this.powerUp,
  pos: this.pos,
  rot: this.rot,
  vel: this.vel,
  rotv: this.rotv,
  accel: this.accel,
  walkerPitch: this.walkerPitch
 }, "PlayerTank");
 if (this.shootDelay <= 0.0)
 {
  if ($Input.keyHeld($Input.CONSTANTS.K_SPACE) || 
   $Input.touchRegionHeld($Input.CONSTANTS.V_BUTTON1))
  {
      m3setM4(this.bulletMat3, this.mat4);
   v3setXYZ(this.bulletOffset, 0.70 * this.currentCannon - 0.35, 0.35, -1.7);
   if (this.powerUp === PowerUp.WALKER)
   {
    m3setRotQ($3D.temp.mat3, this.hull.rot);
    m3setM3($3D.temp.mat3b, this.bulletMat3);
    m3eqMultiply(this.bulletMat3, $3D.temp.mat3b, $3D.temp.mat3);
    v3sub(this.bulletOffset, this.origin);
       }
   v3eqTransformM3(this.bulletOffset, this.bulletOffset, this.bulletMat3);
      let bullet = this.scene.bulletFactory.createBullet(
    this.pos, 
    this.bulletOffset,
    this.bulletMat3, 
    this.team);
   $Net.send({
    type: "bullet",
    team: this.team,
    pos: bullet.pos,
    vel: bullet.vel,
    mat3: bullet.mat3,
    endPos: bullet.endPos
   }, false);
   this.shootDelay = (this.powerUp === PowerUp.RAPID ? 
    CyberTank.RAPID_FIRE_TIME : 
    CyberTank.SHOOT_TIME);
   this.currentCannon = (this.currentCannon + 1) % 2;
  }
 }
 else
 {
  this.shootDelay -= dt;
 }
}
}
class CyberTeam
{
static getColorForTeam(team)
{
 return CyberTeam.TEAM_COLORS[team];
}
static getRandomTeam()
{
 return $Noise.randint(0,CyberTeam.NUM_TEAMS-1);
}
}
CyberTeam.NUM_TEAMS = 8;
CyberTeam.BOUNDARY_COLOR = v4newRGBA(0.0, 0.0, 1.0, 1.0);
CyberTeam.NEUTRAL_COLOR = v4newRGBA(0.0, 0.0, 1.0, 1.0);
CyberTeam.TEAM_COLORS = [
v4newRGBA(1.0, 0.0, 0.0, 1.0),
v4newRGBA(0.0, 1.0, 0.0, 1.0),
v4newRGBA(0.0, 0.8, 1.0, 1.0),
v4newRGBA(0.8, 0.0, 1.0, 1.0),
v4newRGBA(1.0, 0.6, 0.0, 1.0),
v4newRGBA(1.0, 1.0, 0.0, 1.0),
v4newRGBA(1.0, 1.0, 1.0, 1.0),
v4newRGBA(1.0, 0.0, 1.0, 1.0)
];
class GameAudio
{
constructor()
{
  $Audio = this;
 $Audio.requested = true;
  $Audio.enabled = false;
 $Audio.CONSTANTS =
 {
  SINE: "sine",
  SQUARE: "square",
  SAWTOOTH: "sawtooth",
  TRIANGLE: "triangle",
  BUFFER: "buffer",
  CUSTOM: "custom",
  DEFAULT_SAMPLE_RATE: 44100
 };
 $Audio.KEYS =
 [
  "Major", "minor"
 ];
 $Audio.nodes = ["DummyNode0"];
 $Audio.masterVolume = null;
 if ($Audio.requested) 
 {
  $Logger.info("Audio hooked.");
  $Input.hookFirstGesture(
   $Audio.init.bind($Audio)
  );
 }
 $Audio.onInitHandlers = [];
}
init()
{
 $Audio.context = new AudioContext();
 const audioTime = $Audio.context.currentTime;
 $Audio.masterVolume = $Audio.context.createGain();
 $Audio.masterVolume.connect($Audio.context.destination);
 $Audio.masterVolume.gain.setValueAtTime(0.5, audioTime);
 $Audio.enabled = true;
 $Logger.info("Audio started!");
 for (let handler of $Audio.onInitHandlers)
 {
  handler();
 }
}
runOnStart(handler)
{
 if ($Audio.enabled) {
  handler();
 }
 else
 {
  $Audio.onInitHandlers.push(handler);
 }
}
mute()
{
 if (!$Audio.enabled) { return; }
 $Audio.masterVolume.gain.setValueAtTime(0.0, audioTime);
}
setVolume(vol)
{
 if (!$Audio.enabled) { return; }
 const audioTime = $Audio.context.currentTime;
 vol = vol || 0.50;
 if (vol < 0.0) vol = 0.0;
 if (vol > 1.0) vol = 1.0;
 $Audio.masterVolume.gain.setValueAtTime(vol, audioTime);
}
createBuffer(duration, optSampleRate)
{
 if (!$Audio.enabled) { return null; }
 const sampleRate = optSampleRate || $Audio.CONSTANTS.DEFAULT_SAMPLE_RATE;
 const numSamples = (sampleRate * duration) | 0;
 let buffer = $Audio.context.createBuffer(1, numSamples, sampleRate);
 return buffer;
}
createBufferSource(buffer, vol)
{
 if (!$Audio.enabled) { return -1; }
 const audioTime = $Audio.context.currentTime;
 vol = vol || 0.5;
 if (vol < 0.0) vol = 0.0;
 if (vol > 1.0) vol = 1.0;
 let id = $Audio.nodes.length;
 let node = {
  type: "bufferSource",
  source: $Audio.context.createBufferSource(),
  volume: $Audio.context.createGain(),
  started: false
 }
 $Audio.nodes.push(node);
 node.source.buffer = buffer;
 node.source.loop = true;
 node.volume.gain.setValueAtTime(vol, audioTime);
 node.source.connect(node.volume);
 node.volume.connect($Audio.masterVolume);
  return id;
}
startBufferSource(id, vol, time)
{
 if (!$Audio.enabled) { return -1; }
 if (id >= 0) {
  let node = $Audio.nodes[id];
  if (!node) return; 
  const audioTime = $Audio.context.currentTime + (time || 0);
  vol = vol || 0.5;
  if (vol < 0.0) vol = 0.0;
  if (vol > 1.0) vol = 1.0;
  node.volume.gain.setValueAtTime(vol, audioTime);
  if (!node.started)
  {
   node.source.start();
   node.started = true;
  }
 }
}
createOscillator(freq, vol, oscType)
{
 if (!$Audio.enabled) { return -1; }
 const audioTime = $Audio.context.currentTime;
 freq = freq || 440;
 oscType = oscType || $Audio.CONSTANTS.SAWTOOTH;
 vol = vol || 0.5;
 if (vol < 0.0) vol = 0.0;
 if (vol > 1.0) vol = 1.0;
 let id = $Audio.nodes.length;
 let node = {
  type: "oscillator",
  source: $Audio.context.createOscillator(),
  volume: $Audio.context.createGain(),
  started: false
 };
 $Audio.nodes.push(node);
 node.source.type = oscType;
  node.source.frequency.setValueAtTime(freq, audioTime);
 node.volume.gain.setValueAtTime(vol, audioTime);
 node.source.connect(node.volume);
 node.volume.connect($Audio.masterVolume);
 return id;
}
startOscillator(id, freq, time)
{
 if (!$Audio.enabled) { return -1; }
 if (id >= 0) {
  let node = $Audio.nodes[id];
  if (!node) return; 
  const audioTime = $Audio.context.currentTime + (time || 0);
  node.volume.gain.cancelScheduledValues(audioTime);
  node.source.frequency.cancelScheduledValues(audioTime);
  if (!node.started)
  {
   node.volume.gain.setValueAtTime(0.0, audioTime);
   node.source.frequency.setValueAtTime(freq, audioTime);
      node.source.start(audioTime);
   node.started = true;
  }
 }
}
updateOscillator(id, freq, vol, time)
{
 if (!$Audio.enabled) { return -1; }
 if (id >= 0) {
  let node = $Audio.nodes[id];
  if (!node) return; 
  const audioTime = $Audio.context.currentTime + (time || 0);
    if (!isNaN(vol)) 
  {
   if (vol < 0.0) vol = 0.0;
   if (vol > 1.0) vol = 1.0;
   node.volume.gain.setValueAtTime(vol, audioTime);
  }
    node.source.frequency.setValueAtTime(freq, audioTime);
  if (!node.started)
  {
   node.source.start();
   node.started = true;
  }
 }
}
rampOscillatorFreq(id, freq, time)
{
 if (!$Audio.enabled) { return -1; }
 if (id >= 0) 
 {
  let node = $Audio.nodes[id];
  if (!node) return; 
    const audioTime = $Audio.context.currentTime + (time || 0);
    node.source.frequency.linearRampToValueAtTime(freq, audioTime);
 }
}
rampNodeVolume(id, vol, time)
{
 if (!$Audio.enabled) { return -1; }
 if (id >= 0) {
  let node = $Audio.nodes[id];
  if (!node) return; 
  const audioTime = $Audio.context.currentTime + (time || 0);
  if (!isNaN(vol)) 
  {
   if (vol < 0.0001) vol = 0.0001;
   if (vol > 1.0) vol = 1.0;
   node.volume.gain.linearRampToValueAtTime(vol, audioTime);
  }
 }
}
stopNode(id)
{
 if (!$Audio.enabled) { return -1; }
 const audioTime = $Audio.context.currentTime;
 if (id >= 0) 
 {
  let node = $Audio.nodes[id];
  if (!node) return;
  node.volume.gain.setValueAtTime(vol, audioTime);
  if (node.started) 
  {
   node.source.stop(audioTime);
  }
  node.started = false;
 }
}
}
class AssetCache
{
constructor ()
{
  $Cache = this;
 $Cache.purgeCache();
}
purgeCache()
{
 $Logger.log("Purging asset cache.");
 $Cache.cachedResources = {};
}
key(assetType, assetNameUnique)
{
 return "cached_" + assetType + "_" + assetNameUnique;
}
fetch(assetType, assetNameUnique)
{
 let key = $Cache.key(assetType, assetNameUnique);
 let lookupAsset = $Cache.cachedResources[key];
 if (lookupAsset) 
 {
    return lookupAsset;
 }
  return null;
}
place(assetType, assetNameUnique, asset)
{
   let key = $Cache.key(assetType, assetNameUnique);
  $Cache.cachedResources[key] = asset;
    return asset;
}
make(assetType, assetNameUnique, typeConstructor, constructorArgs)
{
 return $Cache.fetch(assetType, assetNameUnique) ||
  $Cache.place(assetType, assetNameUnique, 
   new typeConstructor(...constructorArgs));
}
}
new AssetCache();
class GameEventSystem
{
constructor ()
{
  $Event = this;
  $Event.subscriptions = {}; 
  $Event.unsubscribe = {}; 
}
dispatch(eventName, eventBody)
{
  let subscriptions = $Event.subscriptions[eventName];
 if (subscriptions) 
 {
  for (let subscription of subscriptions)
  {
   subscription.handler.call(subscription.subscriber, eventBody);
  }
 }
}
subscribe(eventName, subscriber, handler)
{
  let subscriptions = $Event.subscriptions[eventName];
 if (!(subscriptions)) 
 {
  $Event.subscriptions[eventName] = subscriptions = [];
 }
 subscriptions.push({
  subscriber: subscriber,
  handler: handler
 });
 let unsubscribe = $Event.unsubscribe[subscriber];
 if (!(unsubscribe)) 
 {
  $Event.unsubscribe[subscriber] = unsubscribe = [];
 }
 unsubscribe.push({
  eventName: eventName,
  handler: handler
 });
}
removeHandlerForEvent(eventName, handler)
{
 let subscriptions = $Event.subscriptions[eventName];
 if (subscriptions) 
 {
  for (let idx = 0; idx < subscriptions.length; idx++)
  {
   if (subscriptions[idx].handler === handler)
   {
    subscriptions.splice(idx, 1);
    idx--;
   }
  }
 }
}
removeSubscriber(subscriber)
{
  let unsubscribe = $Event.unsubscribe[subscriber];
 if (unsubscribe) 
 {
  for (let unsubscription of unsubscribe) 
  {
   $Event.removeHandlerForEvent(unsubscribe.eventName, unsubscribe.handler);
  }
  $Event.unsubscribe[subscriber] = null;
 }
}
}
new GameEventSystem();
class SceneCamera extends SceneNode 
{
constructor(name) 
{
 super(name);
 quatSetI(this.rot);
 this.roll = 0.0
 this.pitch = 0.0;
 this.yaw = 0.0;
}
rotationUpdate()
{
 quatSetI(this.rot);
  quatSetDegXYZ(this.rot, -this.pitch, -this.yaw, -this.roll);
}
cameraMatrixUpdate()
{
  m4setView(this.mat4, this.pos, this.rot);
}
update(dt)
{
 this.rotationUpdate();
 this.cameraMatrixUpdate();
 this.updateChildren(dt);
}
}
class FreeAxisNoClipCamera extends SceneNode 
{
constructor(name) 
{
 super(name);
 this.movementSpeed = 8.0;
 this.lookSpeed = 0.5;
 this.movementSpeedTurbo = 20.0;
}
update(dt)
{
 let movespeed = this.movementSpeed;
 if ($Input.keyHeld($Input.CONSTANTS.K_SHIFT))
 {
  movespeed = this.movementSpeedTurbo;
 }
  if ($Input.pointerLockEnabled ||
  $Input.mouseHeld($Input.CONSTANTS.M_LEFT) ||
  $Input.mouseHeld($Input.CONSTANTS.M_RIGHT)) 
 {
  let movement = $Input.mouseMovement();
  if (movement[0] !== 0.0 || movement[1] !== 0.0)
  {
   quatSetDegXYZ($3D.temp.quat, movement[1] * this.lookSpeed, movement[0] * this.lookSpeed, 0.0);
   quatEqMultiply(this.rot, $3D.temp.quat, this.rot);
  }
 }
 let vx = 0.0, vy = 0.0, vz = 0.0;
  if ($Input.keysHeld([$Input.CONSTANTS.K_UP, $Input.CONSTANTS.K_W]))
 {
  vz -= 1.0;
 }
 if ($Input.keysHeld([$Input.CONSTANTS.K_DOWN, $Input.CONSTANTS.K_S]))
 {
  vz += 0.8;
 }
 if ($Input.keysHeld([$Input.CONSTANTS.K_LEFT, $Input.CONSTANTS.K_A]))
 {
  vx -= 1.0;
 }
 if ($Input.keysHeld([$Input.CONSTANTS.K_RIGHT, $Input.CONSTANTS.K_D]))
 {
  vx += 1.0;
 }
 if ($Input.keyHeld($Input.CONSTANTS.K_Q))
 {
  vy -= 1.0;
 }
 if ($Input.keyHeld($Input.CONSTANTS.K_E))
 {
  vy += 1.0;
 }
 if (vx !== 0.0 || vy !== 0.0 || vz !== 0.0)
 {
  quatEqInverse($3D.temp.quat, this.rot);
  m3setRotQ($3D.temp.mat3, $3D.temp.quat);
  v3setXYZ($3D.temp.vec3, vx, vy, vz);
  v3eqTransformM3(this.vel, $3D.temp.vec3, $3D.temp.mat3);
  v3addScaled(this.pos, this.vel, movespeed * dt);
 }
  m4setRotQ(this.mat4, this.rot);
   m4setInvPos($3D.temp.mat4, this.pos);
 m4setM4($3D.temp.mat4b, this.mat4);
 m4eqMultiply(this.mat4, $3D.temp.mat4b, $3D.temp.mat4);
 this.updateChildren(dt);
}
}
class PersistentLoadingScene extends Scene
{
constructor()
{
 super();
 this.durationMS= 10000;
 this.startTime = $3D.getCurTime();
 this.isReady = false;
}
update(dt)
{
}
loadTick()
{
 this.isReady = false;
}
getProgress()
{
 let curTime = $3D.getCurTime();
 let timespan = (curTime - this.startTime) | 0;
 timespan = timespan % (this.durationMS | 0);
 return 1.0 * timespan / this.durationMS;
}
}
class LoadingScene extends Scene
{
constructor(name) 
{
 super(name);
 this.backgroundColor = [0.1, 0.2, 0.3];
 this.foregroundColor = [0.2, 0.7, 0.8];
 this.clearColor = [0.1, 0.1, 0.1];
 this.relativePosition = [0.2, 0.7, 0.6, 0.1];
 this.borderSize = [10, 2];
 this.nextScene = null;
 this.displayProgress = 0.0;
  this.flatShader = Shader.create(Shader);
 this.quadMesh = MeshPrimitives.create(MeshPrimitives.QUAD);
 this.sceneCamera = new SceneCamera();
 this.simRoot.addChild(this.sceneCamera);
 this.backgroundQuad = new RectNode("BackgroundQuad");
 this.backgroundQuad.setColor(this.backgroundColor);
 this.uxRoot.addChild(this.backgroundQuad);
 this.outerFrame = new RectNode("OuterFrame");
 this.outerFrame.setColor(this.foregroundColor);
 this.uxRoot.addChild(this.outerFrame);
 this.innerFrame = new RectNode("InnerFrame");
 this.innerFrame.setColor(this.clearColor);
 this.uxRoot.addChild(this.innerFrame);
 this.progressBar = new RectNode("ProgressBar");
 this.progressBar.setColor(this.foregroundColor);
 this.uxRoot.addChild(this.progressBar);
  this.persistent = true;
 this.isReady = true;
  }
load() { }
loadTick() { }
setNextScene(scene)
{
 this.nextScene = scene;
}
update(dt)
{
 this.displayProgress = 0.02;
 if (this.nextScene)
 {
  if (this.nextScene.isReady)
  {
   $3D.queueOnFrameEnd($3D.setSceneImmediate.bind($3D, this.nextScene));
  }
  else
  {
   this.nextScene.loadTick();
   this.displayProgress = this.nextScene.getProgress();
  }
 }
 let barX = this.relativePosition[0] * $3D.screenWidth;
 let barY = this.relativePosition[1] * $3D.screenHeight;
 let barW = this.relativePosition[2] * $3D.screenWidth;
 let barH = this.relativePosition[3] * $3D.screenHeight;
 this.backgroundQuad.setSize(0, 0, $3D.screenWidth, $3D.screenHeight);
 this.outerFrame.setSize(
  barX - this.borderSize[0],
  barY - this.borderSize[0],
  barW + 2.0 * this.borderSize[0],
  barH + 2.0 * this.borderSize[0]);
 this.innerFrame.setSize(barX, barY, barW, barH);
 this.progressBar.setSize(
  barX + this.borderSize[1], 
  barY + this.borderSize[1], 
  (barW - 2.0 * this.borderSize[1]) * this.displayProgress, 
  barH - 2.0 * this.borderSize[1]);
 super.update(dt);
}
draw()
{
 if (this.flatShader.isReady && this.quadMesh.isReady)
 {
  super.draw();
 }
}
}
class DevMesh extends Mesh
{
exporter()
{
 let stats = this.validate();
      function align(x) 
 { 
  return 4 * Math.ceil(x/4); 
 }
 function pack(num, sz, dim) 
 {
  return (num > 0) ? align(4 + num * sz * dim) : 0;
 }
                     const toc = {};
 toc.header = align(11 * 4);
 toc.metadata = align(6 * 1);
 toc.strings = align(0);
 toc.indices = pack(stats.iNumIndices, 2, 1);
 toc.vertices = pack(stats.iNumVertices, 4, mesh.vertexDimension);
 toc.normals = pack(stats.iNumNormals, 4, mesh.normalDimension);
 toc.uvs  = pack(stats.iNumUVs, 4, mesh.uvDimension);
 toc.colors = pack(stats.iNumColors, 1, mesh.colorDimension);
 toc.boneIds = pack(stats.iNumBoneIds, 1, mesh.boneDimension);
 toc.boneWeights = pack(stats.iNumBoneWeights, 4, mesh.boneDimension);
 toc.animData = align(0);
 const filesize = 16 + 
  toc.header + toc.metadata + toc.strings +
  toc.indices + toc.vertices + toc.normals + toc.uvs + toc.colors +
  toc.boneIds + toc.boneWeights + toc.animData;
 const data = new ArrayBuffer(filesize);
 const view = new DataView(data);
  view.setUint32(0, 0x54444745);
 view.setUint32(4, 0x00000001);
 view.setUint32(8, filesize);
  view.setUint32(16, toc.header);
 view.setUint32(20, toc.metadata);
 view.setUint32(24, toc.strings);
 view.setUint32(28, toc.indices);
 view.setUint32(32, toc.vertices);
 view.setUint32(36, toc.normals);
 view.setUint32(40, toc.uvs);
 view.setUint32(44, toc.colors);
 view.setUint32(48, toc.boneIds);
 view.setUint32(52, toc.boneWeights);
 view.setUint32(56, toc.animData);
 let seek;
 let chapterSeek = 16 + toc.header;
  {
  seek = chapterSeek;
  view.setUint8(mesh.primitiveDimension, seek++);
  view.setUint8(mesh.vertexDimension, seek++);
  view.setUint8(mesh.normalDimension, seek++);
  view.setUint8(mesh.uvDimension, seek++);
  view.setUint8(mesh.colorDimension, seek++);
  view.setUint8(mesh.boneDimension, seek++);
  chapterSeek += toc.metadata;
 }
  {
 }
  if (toc.indices > 0)
 {
  seek = chapterSeek;
  view.setUint32(stats.iNumIndices, seek); seek += 4;
  for (let ii = 0; ii < stats.iNumIndices; ii++) {
   view.setUint16(mesh.geometry.indices[ii], seek); seek += 2;
  }
  chapterSeek += toc.indices;
 }
  if (toc.vertices > 0)
 {
  seek = chapterSeek;
  view.setUint32(stats.iNumVertices, seek); seek += 4;
  const count = stats.iNumVertices * mesh.vertexDimension;
  for (let vi = 0; vi < count; vi++) {
   view.setFloat32(mesh.geometry.vertices[vi], seek); seek += 4;
  }
  chapterSeek += toc.vertices;
 }
  if (toc.normals > 0)
 {
  seek = chapterSeek;
  view.setUint32(stats.iNumNormals, seek); seek += 4;
  const count = stats.iNumNormals * mesh.normalDimension;
  for (let ni = 0; ni < count; ni++) {
   view.setFloat32(mesh.geometry.normals[ni], seek); seek += 4;
  }
  chapterSeek += toc.normals;
 }
  if (toc.uvs > 0)
 {
  seek = chapterSeek;
  view.setUint32(stats.iNumUVs, seek); seek += 4;
  const count = stats.iNumUVs * mesh.uvDimension;
  for (let ui = 0; ui < count; ui++) {
   view.setFloat32(mesh.geometry.uvs[ui], seek); seek += 4;
  }
  chapterSeek += toc.uvs;
 }
  if (toc.colors > 0)
 {
  seek = chapterSeek;
  view.setUint32(stats.iNumColors, seek); seek += 4;
  const count = stats.iNumColors * mesh.colorDimension;
  for (let ci = 0; ci < count; ci++) {
   view.setUint8(mesh.geometry.colors[ci], seek); seek += 1;
  }
  chapterSeek += toc.colors;
 }
  if (toc.boneIds > 0)
 {
  seek = chapterSeek;
  view.setUint32(stats.iNumBoneIds, seek); seek += 4;
  const count = stats.iNumboneIds * mesh.Dimension;
  for (let bi = 0; bi < count; bi++) {
   view.setUint8(mesh.geometry.boneIds[bi], seek); seek += 1;
  }
  chapterSeek += toc.boneIds;
 }
  if (toc.boneWeights > 0)
 {
  seek = chapterSeek;
  view.setUint32(stats.iNumBoneWeights, seek); seek += 4;
  const count = stats.iNumBoneWeights * mesh.Dimension;
  for (let bi = 0; bi < count; bi++) {
   view.setFloat32(mesh.geometry.boneWeights[bi], seek); seek += 4;
  }
  chapterSeek += toc.boneWeights;
 }
  {
 }
  let sum = 0x00000000 | 0;
 for (let i = 0; i < filesize; i += 4)
 {
  sum = (sum ^ view.getUint32(i)) | 0;
 }
 sum = sum ^ 0x4455434B;
 view.setUint32(12, sum);
 return data;
}
deindex()
{
  if (this.geometry.indices && this.geometry.indices.length > 0)
 {
  let fullGeometry = 
  {
   vertices: [], 
   normals: [], 
   uvs: [],
   indices: []
  };
  let hasNormals = (this.geometry.normals && this.geometry.normals.length > 0);
  let hasUVs = (this.geometry.uvs && this.geometry.uvs.length > 0);
  let data = this.geometry.indices;
  let len = data.length;
  for (let i = 0; i < len; i++)
  {
   let index = data[i];
   for (let v = 0; v < this.vertexDimension; v++)
   {
    fullGeometry.vertices.push(this.geometry.vertices[index * this.vertexDimension + v]);
   }
   if (hasNormals)
   {
    for (let n = 0; n < this.normalDimension; n++)
    {
     fullGeometry.normals.push(this.geometry.normals[index * this.normalDimension + n]);
    }
   }
   if (hasUVs)
   {
    for (let uv = 0; uv < this.uvDimension; uv++)
    {
     fullGeometry.uvs.push(this.geometry.uvs[index * this.uvDimension + uv]);
    }
   }
  }
  this.geometry = fullGeometry;
  this.unbuffer();
 }
 else
 {
   }
}
computeFlatNormals()
{
  this.geometry.normals = [];
 let normal = v3new();
 let v1 = v3new();
 let v2 = v3new();
 let v3 = v3new();
 let data = this.geometry.vertices;
 let len = data.length;
 for (let v = 0; v < len; v += 9)
 {
  v3setXYZ(v1, data[v+0], data[v+1], data[v+2]);
  v3setXYZ(v2, data[v+3], data[v+4], data[v+5]);
  v3setXYZ(v3, data[v+6], data[v+7], data[v+8]);
  v3sub(v2, v1);
  v3sub(v3, v1);
  v3eqCross(normal, v2, v3);
  v3norm(normal);
  this.geometry.normals.push(normal[0], normal[1], normal[2]);
  this.geometry.normals.push(normal[0], normal[1], normal[2]);
  this.geometry.normals.push(normal[0], normal[1], normal[2]);
 }
 return;
}
computeSmoothNormals()
{
  let vnbuf = [];
 let normal = v3new();
 let v1 = v3new(); let v2 = v3new(); let v3 = v3new();
 let data = this.geometry.indices;
 let data_v = this.geometry.vertices;
 let len = data.length;
 for (let f = 0; f < len; f += 3)
 {
  let i1 = data[f]; let i1_3 = 3 * i1;
  let i2 = data[f+1]; let i2_3 = 3 * i2;
  let i3 = data[f+2]; let i3_3 = 3 * i3;
  v3setXYZ(v1, data_v[i1_3], data_v[i1_3 + 1], data_v[i1_3 + 2]);
  v3setXYZ(v2, data_v[i2_3], data_v[i2_3 + 1], data_v[i2_3 + 2]);
  v3setXYZ(v3, data_v[i3_3], data_v[i3_3 + 1], data_v[i3_3 + 2]);
  v3eqSub(v2, v2, v1);
  v3eqSub(v3, v3, v1);
  v3eqCross(normal, v2, v3);
  v3norm(normal);
  let r;
  r = vnbuf[i1] || [0.0, 0.0, 0.0, 0];
  r[0] += normal[0]; r[1] += normal[1]; r[2] += normal[2]; r[3]++;
  vnbuf[i1] = r;
  r = vnbuf[i2] || [0.0, 0.0, 0.0, 0];
  r[0] += normal[0]; r[1] += normal[1]; r[2] += normal[2]; r[3]++;
  vnbuf[i2] = r;
  r = vnbuf[i3] || [0.0, 0.0, 0.0, 0];
  r[0] += normal[0]; r[1] += normal[1]; r[2] += normal[2]; r[3]++;
  vnbuf[i3] = r;
 }
 this.geometry.normals = [];
 len = this.geometry.vertices.length / 3;
 for (let v = 0; v < len; v++)
 {
  let normalRecord = vnbuf[v] || [0.0, 0.0, 0.0, 1];
  let scale = 1.0 / normalRecord[3];
  this.geometry.normals.push(scale * normalRecord[0], scale * normalRecord[1], scale * normalRecord[2]);
 }
 return;
}
}

const NORMAL_TEST_VERTEX_SHADER = `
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
`;

const NORMAL_TEST_FRAGMENT_SHADER = `
#ifdef GL_ES
precision highp float;
#endif
uniform vec4 uColor;
varying vec3 vNormal;
void main(void)
{
  gl_FragColor = vec4(abs(normalize(vNormal)), 1.0);
}
`;
class NormalTestShader extends Shader 
{
constructor(name)
{
 super(name);
 this.vertexShaderSource = NORMAL_TEST_VERTEX_SHADER;
 this.fragmentShaderSource = NORMAL_TEST_FRAGMENT_SHADER;
 this.addAttribute("normal", "aNormal");
}
}

const NORMAL_COLOR_VERTEX_SHADER = `
attribute vec3 aVertex;
attribute vec3 aNormal;
uniform mat4 uPMatrix;
uniform mat4 uVMatrix;
uniform mat4 uWMatrix;
varying vec3 vNormal;
void main(void)
{
  gl_Position = uPMatrix * uVMatrix * uWMatrix * vec4(aVertex, 1.0);
  vNormal = normalize(vec3(uWMatrix * vec4(aNormal, 0.0)));
}
`;

const NORMAL_COLOR_FRAGMENT_SHADER = `
#ifdef GL_ES
precision highp float;
#endif
uniform vec4 uColor;
uniform vec4 uLight1;
uniform float uAmbientLight;
varying vec3 vNormal;
void main(void)
{
  float lightness = uAmbientLight + uLight1[3] * clamp(0.8 * dot(vNormal, vec3(uLight1) + 0.3), 0.0, 1.0);
  gl_FragColor = vec4(lightness * vec3(uColor), uColor[3]);
}
`;
class NormalColorShader extends Shader 
{
constructor(name)
{
 super(name);
 this.vertexShaderSource = NORMAL_COLOR_VERTEX_SHADER;
 this.fragmentShaderSource = NORMAL_COLOR_FRAGMENT_SHADER;
 this.addAttribute("normal", "aNormal");
 this.addUniform("ambient", "uAmbientLight", "1f", 0.4);
 this.addUniform("light1", "uLight1", "4f", v4newXYZW(0.4243, 0.7071, 0.5657, 0.6))
}
}

const NORMAL_TEXTURE_VERTEX_SHADER = `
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
`;

const NORMAL_TEXTURE_FRAGMENT_SHADER = `
#ifdef GL_ES
precision highp float;
#endif
uniform sampler2D uSampler;
uniform vec4 uColor;
uniform vec4 uLight1;
uniform float uAmbientLight;
varying vec2 vTexCoord;
varying vec3 vNormal;
void main(void)
{
  float lightness = uAmbientLight + uLight1[3] * clamp(0.2 + 0.9 * dot(vNormal, vec3(uLight1)), 0.0, 1.0);
  gl_FragColor = texture2D(uSampler, 1.0 * vTexCoord) * vec4(lightness * vec3(uColor), uColor[3]);
}
`;
class NormalTextureShader extends Shader 
{
constructor(name)
{
 super(name);
 this.vertexShaderSource = NORMAL_TEXTURE_VERTEX_SHADER;
 this.fragmentShaderSource = NORMAL_TEXTURE_FRAGMENT_SHADER;
 this.addAttribute("uv", "aTexCoord");
 this.addAttribute("normal", "aNormal");
 this.addUniform("texture", "uSampler", "1i", 0);
 this.addUniform("ambient", "uAmbientLight", "1f", 0.4);
 this.addUniform("light1", "uLight1", "4f", v4newXYZW(0.4243, 0.5657, 0.7071, 0.6))
}
}
class CyberCamera extends SceneCamera 
{
constructor(name) 
{
 super(name);
 this.targetA = null;
 this.targetB = null;
 this.distance = 12.0;
 this.pitch = -20.0;
 this.trackingPos = v3newXYZ(0.0, 0.0, 0.0);
 this.trackingHeading = quatNew();
 this.velSpring = 2.0;
 this.rotSpring = 1.8;
}
setTarget(nodeA, nodeB, dist, pitch, reset)
{
 this.targetA = nodeA;
 this.targetB = nodeB;
 if (!isNaN(dist)) {
  this.distance = dist;
 }
 if (!isNaN(pitch)) {
  this.pitch = pitch;
 }
 if (reset)
 {
  this.computeTracking();
  v3setV(this.pos, this.trackingPos);
  quatSetQ(this.rot, this.trackingHeading);
 }
}
computeTracking()
{
 if (this.targetA && this.targetB) 
 {
    quatEqMultiply(this.trackingHeading, this.targetA.rot, this.targetB.rot);
  quatSetI($3D.temp.quat);
  quatRotateDegX($3D.temp.quat, this.pitch);
  quatEqMultiply(this.trackingHeading, this.trackingHeading, $3D.temp.quat);
  m3setRotQ($3D.temp.mat3, this.trackingHeading);
  v3setXYZ($3D.temp.vec3, 0.0, 0.0, this.distance * this.targetA.zoom);
  v3eqTransformM3($3D.temp.vec3, $3D.temp.vec3, $3D.temp.mat3)
  v3eqAdd(this.trackingPos, this.targetA.pos, $3D.temp.vec3);
  v3sub(this.trackingPos, this.targetA.origin);
   }
}
update(dt)
{
 this.computeTracking();
 v3eqSub($3D.temp.vec3, this.trackingPos, this.pos);
 v3eqScaled(this.vel, $3D.temp.vec3, this.velSpring);
 v3addScaled(this.pos, this.vel, dt);
 quatEqSlerp(this.rot, this.rot, this.trackingHeading, dt * this.rotSpring);
 m4setView(this.mat4, this.pos, this.rot);
 this.updateChildren(dt);
}
}
function startup() 
{
new GameCanvas3D("game", document);
$3D.loadScene(TankArenaScene);
setTimeout(loop, 0);
}
function loop()
{
$3D.tick();
$3D.requestFrame(loop);
}
window.onload = startup;
