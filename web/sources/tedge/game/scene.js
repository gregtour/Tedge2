// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:Scene
// after:(StreamingAsset)
// include:($3D,SceneNode)
// include:(m4setI,m4setM4)
// }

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

        // @if[DEVO]
        this.devTimer = new TimerNode("InspectTimer");
        this.simRoot.addChild(this.devTimer);
        this.devTimer.timeEvent.listen(this.inspectSceneGraph.bind(this));
        this.devTimer.interval = 1.0;
        this.uxRoot.addChild(new FPSCounter());
        // @endif
    }

    // @if[DEVO]
    inspectSceneGraph()
    {
        let namedNodes = [];
        this.walk((node) => {
            namedNodes.push(node.name);
        });
        $Bench.inspect(namedNodes);
    }
    // @endif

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

// @end
