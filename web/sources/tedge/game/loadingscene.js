// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:PersistentLoadingScene
// after:(Scene)
// include:()
// }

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

// @end


// @build {
// class:LoadingScene
// after:(Scene)
// include:($Logger,SceneCamera,Shader,RectNode,MeshPrimitives)
// }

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

        // only *this scene* can instantiate resources in the constructor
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

        // mark the scene as ready instantly
        this.persistent = true;
        this.isReady = true;
        //this.onReady.hasFired = true;
        //this.onReady.prevPayload = this;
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

// @end
