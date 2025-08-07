// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:SpinningMesh
// after:(SceneNode)
// include:($3D,$Cache)
// include:(v3eqScaled)
// include:(quatSetDegXYZ)
// }

class SpinningMesh extends SceneNode
{
    constructor(name)
    {
        super(name);

        this.rotSpeed = v3newXYZ(0.0, 5.0, 1.0);
        this.time = 0.0;
    }

    update(dt)
    {
        this.time += dt;

        v3eqScaled($3D.temp.vec3, this.rotSpeed, this.time);
        let r = $3D.temp.vec3;
        quatSetDegXYZ(this.rot, r[0], r[1], r[2]);

        super.update(dt);
    }
}

// @end

// @build {
// class:SpinningTriangle
// after:(SpinningMesh)
// include:(MeshPrimitives,TextureLoader,TextureShader)
// include:(v3setXYZ,v4setRGBA)
// }

class SpinningTriangle extends SpinningMesh
{
    constructor(name)
    {
        super(name);
        v3setXYZ(this.pos, 0.0, 0.0, -10.0);
        v3setXYZ(this.scale, 5.0, 5.0, 5.0);
        v4setRGBA(this.color, 1.0, 1.0, 1.0, 1.0);
        v3setXYZ(this.rotSpeed, 0.0, 0.0, 10.0);
    }

    load()
    {
        this.mesh = this.scene.asset(MeshPrimitives.create(MeshPrimitives.TRIANGLE));
        this.texture = this.scene.asset(TextureLoader.create("test.png"));
        this.shader = this.scene.asset(Shader.create(TextureShader));
        //this.shader = this.scene.asset(Shader.create(UVTestShader));
    }
}

// @end

// @build {
// class:SpinningTriangleScene
// after:(Scene)
// include:(SpinningTriangle)
// }


class SpinningTriangleScene extends Scene
{
    constructor()
    {
        super();

        this.tri = new SpinningTriangle();
        this.worldRoot.addChild(this.tri);
        this.sceneCamera = new SceneNode();
        this.simRoot.addChild(this.sceneCamera);
    }

    start()
    {
        super.start();
    }
}

// @end

// @build {
// class:SpinningQuad
// after:(SpinningMesh)
// include:(MeshPrimitives,TextureLoader,TextureShader)
// include:(v3setXYZ,v4setRGBA)
// }

class SpinningQuad extends SpinningMesh
{
    constructor(name)
    {
        super(name);

        v3setXYZ(this.pos, 0.0, 0.0, -10.0);
        v3setXYZ(this.scale, 3.0, 3.0, 3.0);
        v4setRGBA(this.color, 0.9, 0.9, 0.9, 1.0);
        v3setXYZ(this.rotSpeed, 1.0, 5.0, -10.0);
    }

    load()
    {
        this.mesh = this.scene.asset(MeshPrimitives.create(MeshPrimitives.QUAD));
        this.shader = this.scene.asset(Shader.create(TextureShader));
        this.texture = this.scene.asset(TextureLoader.create("test.png"));
        //TextureGenerator.create(TextureGenerator.exampleGenerator());
    }
}

// @end

// @build {
// class:SpinningQuadScene
// after:(Scene)
// include:(SceneCamera,SpinningQuad)
// }

class SpinningQuadScene extends Scene
{
    constructor()
    {
        super();        

        this.worldRoot.addChild(new SpinningQuad());
        this.sceneCamera = new SceneCamera();
        this.simRoot.addChild(this.sceneCamera);
    }
}

// @end

// @build {
// class:SpinningCube
// after:(SpinningMesh)
// include:(MeshLoader,TextureLoader,TextureShader)
// include:(v3setXYZ,v4setRGBA)
// }

class SpinningCube extends SpinningMesh
{
    constructor(name, scene)
    {
        super(name, scene);
        v3setXYZ(this.scale, 2.0, 2.0, 2.0);
        v4setRGBA(this.color, 0.6, 0.7, 0.6, 1.0);
        v3setXYZ(this.rotSpeed, 1.0, 5.0, 10.0);
    }

    load()
    {
        this.mesh = this.scene.asset(MeshLoader.create("cube.obj"));
        this.shader = this.scene.asset(Shader.create(TextureShader));
        this.texture = this.scene.asset(TextureLoader.create("test.png"));
    }

    update(dt)
    {
        let scale = (Math.sin(this.time) + 1.0) + 1.5;
        v3setXYZ(this.scale, scale, scale, scale);
        super.update(dt);
    }
}

// @end

// @build {
// class:SpinningCubeScene
// after:(Scene)
// include:(InspectCamera,SpinningCube)
// }

class SpinningCubeScene extends Scene
{
    constructor()
    {
        super();        

        this.cube = new SpinningCube();
        this.worldRoot.addChild(this.cube);

        this.sceneCamera = new InspectCamera(); //new SceneCamera();
        v3setXYZ(this.sceneCamera.pos, 0.0, 0.0, 10.0);
        this.simRoot.addChild(this.sceneCamera);
    }
}

// @end

// @build {
// class:TankPlane
// after:(SceneNode)
// include:()
// }

class TankPlane extends SceneNode
{
    constructor()
    {


    }

    draw()
    {
        this.drawChildren();
    }

    update(dt)
    {


        super.update(dt);
    }
}

// @end

// @build {
// class:TankPreviewScene
// after:(Scene)
// include:(m4new,quatNew,quatSetI)
// include:(OrbitCamera,MeshPrimitives,MeshLoader,TextureLoader,TextureShader)
// include:(v3setXYZ,v4setRGBA)
// include:(quatSetDegXYZ)
// include:(quatRotateDegY)
// include:(m4setRotQ)
// }

class TankPreviewScene extends Scene
{
    constructor()
    {
        super();

        $Noise.setSeed(0);

        this.tank = new SceneNode("Tank");
        v3setXYZ(this.tank.scale, 1.0, 1.0, 1.0);
        v3setXYZ(this.tank.pos, 0.0, 0.0, 0.0);
        v4setRGBA(this.tank.color, 0.0, 1.0, 0.0, 1.0);

        this.ground = new SceneNode("Ground");
        v3setXYZ(this.ground.scale, 100.0, 1.0, 100.0);
        quatSetDegXYZ(this.ground.rot, 0.0, 0.0, 0.0);
        v4setRGBA(this.ground.color, 0.0, 0.0, 1.0, 1.0);
        v3setXYZ(this.ground.pos, 0.0, -11.0, 0.0);

        this.box = new SceneNode("Box");
        v4setRGBA(this.box.color, 1.0, 0.0, 1.0, 1.0);
        v3setXYZ(this.box.pos, 0.0, -5.0, 0.0);
        v3setXYZ(this.box.scale, 5.0, 5.0, 5.0);

        //for (let i = 0; i < 5; i++) {
        //    let box = this.box.clone();
        //    v3setXYZ(box.pos, 20 * $Noise.randint(0,10) - 100, box.pos[1], 20 * $Noise.randint(0, 10) - 100);
        //}

        //this.sceneCamera = new GymbalCamera();
        this.sceneCamera = new OrbitCamera();
        this.sceneCamera.distance = 30.0;
        v3setXYZ(this.sceneCamera.orbitPoint, 0.0, -3.0, 0.0);
        v3setXYZ(this.sceneCamera.pos, 0.0, 0.0, 10.0);

        this.worldRoot.addChild(this.tank);
        this.worldRoot.addChild(this.ground);
        this.worldRoot.addChild(this.box);
        this.simRoot.addChild(this.sceneCamera);
    }

    load()
    {
        super.load();

        let cyberTexture = this.asset(TextureLoader.create("thick.png", $3D.gl.NEAREST));

        let transform = m4new();
        let transformRot = quatNew();
        quatSetI(transformRot);
        quatRotateDegY(transformRot, -90.0);
        m4setRotQ(transform, transformRot);

        this.tank.mesh = this.asset(MeshLoader.create("tank.obj", transform));
        this.tank.shader = this.asset(Shader.create(TextureShader));
        this.tank.texture = cyberTexture;

        this.ground.mesh = this.asset(MeshLoader.create("cube.obj"));  //MeshPrimitives.create(MeshPrimitives.QUAD);
        this.ground.shader = this.asset(Shader.create(TextureShader));
        this.ground.texture = cyberTexture;

        this.box.mesh = this.asset(MeshLoader.create("cube.obj"));
        this.box.shader = this.asset(Shader.create(TextureShader));
        this.box.texture = cyberTexture;
    }

    start()
    {
        super.start();
    }
}

// @end

// @build {
// class:StaticCube
// after:(SceneNode)
// include:(MeshLoader,NormalTestShader)
// include:(v3setXYZ,v4setRGBA)
// }

class StaticCube extends SceneNode
{
    constructor(name, scene)
    {
        super(name, scene);

        v3setXYZ(this.pos, 0.0, 0.0, 0.0);
        v3setXYZ(this.origin, 0.0, 0.0, 0.0);
        v3setXYZ(this.scale, 0.5, 0.5, 0.5);
        v4setRGBA(this.color, 0.2, 0.5, 1.0, 1.0);
        this.t = 0.0;
    }

    load()
    {
        this.mesh = this.scene.asset(MeshLoader.create("cube.obj"));
        this.shader = this.scene.asset(Shader.create(NormalTestShader));
    }
}

// @end

// @build {
// class:StaticCubeScene
// after:(Scene)
// include:(v3setXYZ,v4setRGBA)
// include:($Noise,StaticCube,GymbalCamera)
// include:(quatSetDegXYZ)
// }

class StaticCubeScene extends Scene
{
    constructor()
    {
        super();

        $Noise.setSeed(0);

        for (let z = 0; z < 10; z++)
        {
            for (let x = 0; x < 10; x++)
            {
                let cube = new StaticCube();
                v3setXYZ(cube.pos, 2.0 * x - 9.0, 2.0 * z - 9, 0.0);
                v4setRGBA(cube.color, $Noise.random(0.5) + 0.5, $Noise.random(0.5) + 0.5, $Noise.random(0.5) + 0.5, 1.0);
                quatSetDegXYZ(cube.rot, z * 18, x * 18, 0.0);
                v3setXYZ(cube.scale, 0.5, 0.5, 0.5);
                this.worldRoot.addChild(cube);
            }
        }

        this.sceneCamera = new GymbalCamera();
        //this.sceneCamera = new FreeAxisNoClipCamera();
        v3setXYZ(this.sceneCamera.pos, 0.0, 1.0, 20.0);

        this.simRoot.addChild(this.sceneCamera);
    }
}

// @end

// @build {
// function:openScene
// after:()
// include:(TimerNode)
// include:(FPSCounter)
// include:($3D)
// include:(CyberArenaMenuScene)
// include:(PersistentLoadingScene)
// include:(SpinningTriangleScene,SpinningQuadScene,SpinningCubeScene)
// include:(StaticCubeScene,CityScene,TankPreviewScene,TeamDuckLabsScene)
// include:(MeshPreviewScene,TextureViewerScene)
// include:(TerrainDemoScene,ClothDemoScene)
// include:(TankArenaScene)
// include:(MusicTestScene,SoundEffectsTestScene)
// include:(ChessScene)
// include:(SDFDemoScene)
// include:(SDFMeshScene)
// include:SDFMeshScene2
// include:(FramebufferDemoScene)
// include:(RopeBridgeScene)
// include:(TempleScene)
// include:(WaterScene)
// }

function openScene(sceneName)
{
    const sceneMap = {
        "menu": CyberArenaMenuScene,
        "loading": PersistentLoadingScene,
        "framebuffer": FramebufferDemoScene,
        "tri": SpinningTriangleScene,
        "quad": SpinningQuadScene,
        "chess": ChessScene,
        "cube": SpinningCubeScene,
        "grid": StaticCubeScene,
        "city": CityScene,
        "tank": TankPreviewScene,
        "labs": TeamDuckLabsScene,
        "mesh": MeshPreviewScene,
        "texture": TextureViewerScene,
        "terrain": TerrainDemoScene,
        "cloth": ClothDemoScene,
        "arena": TankArenaScene,
        "music": MusicTestScene,
        "sfx": SoundEffectsTestScene,
        "sdf": SDFDemoScene,
        "sdf-mesh": SDFMeshScene,
        "sdf-mesh-2": SDFMeshScene2,
        "rope-bridge": RopeBridgeScene,
        "temple": TempleScene,
        "water": WaterScene,
    };

    let targetScene = sceneMap[sceneName];
    if (targetScene) {
        $3D.loadScene(targetScene);
    }
}

// @end
