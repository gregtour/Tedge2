// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// module:GameCanvas3D
// after:()
// include:($Logger,$Input)
// include:(LoadingScene,PersistentLoadingScene)
// include:($Net)
// include:($Input)
// include:($Audio)
// include:($Event)
// include:(v3new,v4new,m3new,m4new,quatNew)
// include:(v3newXYZ,v4newRGBA,quatNewWXYZ)
// include:(m4setPerspective,m4setOrtho)
// exports:($3D)
// }

class GameCanvas3D 
{
    getCurTime()
    {
        return (new Date().getTime());
    }

    constructor(optCanvasName, optRootElement, optLoadingSceneConstructor) 
    {
        // @if[CAREFUL]
        if ($3D)
        {
            $Logger.error("Oh no, creating duplicate singleton module for GameCanvas3D.");
        }
        // @endif

        $3D = this;

        //$3D.TO_DEG = 57.2958;
        //$3D.TO_RAD = 0.0174533;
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

        // settings
        $3D.fullscreenRequested = false;
        $3D.fullscreenEnabled = false;

        // engine specific render state
        $3D.activeTexture = null;
        $3D.activeShader = null;

        // 3D canvas webGL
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

        // 2D canvas
        $3D.canvas2dName = "2D";
        $3D.canvas2dSize = 1024; //512;
        $3D.canvas2d = null;
        $3D.context2d = null;

        // timestep
        $3D.minFramerate = 20;
        $3D.maxFramerate = 100;
        $3D.defaultFramerate = 30;
        $3D.minDeltaTime = 1.000 / $3D.maxFramerate;
        $3D.maxDeltaTime = 1.000 / $3D.minFramerate;
        $3D.defaultInterval = 1000.0 / $3D.defaultFramerate;
        $3D.curTimestep = $3D.getCurTime();
        $3D.prevTimestep = $3D.curTimestep;
        $3D.onFrameEnd = [];

        // request animation frame (with polyfill fallback)
        const DEFAULT_FRAMERATE = 30;
        let polyfillRequestAnimationFrame = (
            window.requestAnimationFrame ||
            window.webkitRequestAnimationFrame ||
            window.mozRequestAnimationFrame ||
            window.oRequestAnimationFrame ||
            window.msRequestAnimationFrame ||
            function(/* function */ callback, /* DOMElement */ element) 
            {
                window.setTimeout(function () {
                    callback();
                    $3D.gl.flush();
                }, $3D.defaultInterval);
            });

        // ergonomic frame dispatch handler
        $3D.requestFrame = function (callback) 
        {
            polyfillRequestAnimationFrame(callback, $3D.canvas);
        }

        $3D.init();
        $3D.loadExtensions();

        // // flat drawing helpers
        // $3D.blitter = new Blitter();

        // default scene graph
        const _loadingSceneConstructor = optLoadingSceneConstructor || LoadingScene;
        $3D.loader = new _loadingSceneConstructor();
        $3D.setSceneImmediate($3D.loader);
        // $3D.scene = new LoadingScene(); //new Scene("DefaultScene");
    }

    resize() 
    {
        // find the canvas
        $3D.canvas = $3D.rootElement.getElementById($3D.canvasName);

        // lookup window (or iframe) inner size
        $3D.screenWidth = window.innerWidth;
        $3D.screenHeight = window.innerHeight;

        // fit canvas to window size
        $3D.canvas.width = $3D.screenWidth;
        $3D.canvas.height = $3D.screenHeight;

        // resize the gl context to assigned canvas size
        $3D.gl.viewportWidth = $3D.screenWidth;
        $3D.gl.viewportHeight = $3D.screenHeight;

        // set the viewport and calculate the perspective matrix
        $3D.gl.viewport(0, 0, $3D.screenWidth, $3D.screenHeight);
        $3D.aspectRatio = $3D.screenWidth / $3D.screenHeight;
        m4setPerspective($3D.perspectiveMatrix,
            $3D.viewAngle, 
            $3D.aspectRatio, 
            $3D.nearDist, 
            $3D.farDist);

        // calculate the orthogonal matrix
        m4setOrtho($3D.orthogonalMatrix,
            -0.50 * $3D.screenWidth, 0.5 * $3D.screenWidth,
            -0.50 * $3D.screenHeight, 0.5 * $3D.screenHeight,
            -10.0, 100.0);
        
        // @if[CAREFUL]
        if ($Logger.VERBOSE)
        {
            $Logger.log("Resizing canvas to " + $3D.screenWidth +"x" + $3D.screenHeight);
        }
        // @endif

        $Event.dispatch("RESIZE");
    }

    init() 
    {
        // find the canvas
        $3D.canvas = $3D.rootElement.getElementById($3D.canvasName);
        $3D.canvas.oncontextmenu = function () { return false; }
        
        // get 3D gl context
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
        
        // get 2D context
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
        
        // perspective
        $3D.resize();

        $3D.initRenderState();

        // handle window resizing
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
        // $Logger.info(JSON.stringify($3D.gl.getSupportedExtensions()));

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

            // clear screen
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
            // $Logger.info("(Ignoring) Trying to switch to current scene: " + newScene.name);
            return;
        }

        $Logger.info("Immediately switching to scene: " + newScene.name);
        // @if[CAREFUL]
        if (!newScene.isReady)
        {
            $Logger.warn("Trying to display a scene that isn't ready yet!")
        }
        // @endif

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
        //$3D.gl.pointSize(5.0);
        //$3D.gl.lineWidth(2.0);

        // set up gl default state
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

// @end
