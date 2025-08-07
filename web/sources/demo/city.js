// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:Building
// after:(SceneNode)
// include:(MeshLoader,NormalColorShader)
// include:(v3setXYZ,v4setRGBA)
// }

class Building extends SceneNode
{
    constructor(name, scene)
    {
        super(name, scene);
        v3setXYZ(this.pos, 0.0, 0.0, 0.0);
        v3setXYZ(this.origin, 0.0, -1.0, 0.0);
        v3setXYZ(this.scale, 0.5, 0.5, 0.5);
        v4setRGBA(this.color, 0.2, 0.5, 1.0, 1.0);
    }

    load()
    {
        //this.mesh = MeshPrimitives.create(MeshPrimitives.QUAD);
        //this.texture = TextureLoader.create("test.png");
        this.mesh = this.scene.asset(MeshLoader.create("cube.obj"));
        this.shader = this.scene.asset(Shader.create(NormalColorShader));
    }

    draw()
    {
        super.draw();
    }
}

// @end

// @build {
// class:CityScene
// after:(Scene)
// include:($Noise,Building,OrbitCamera)
// include:(v3setXYZ,v4setRGBA)
// }

class CityScene extends Scene
{
    constructor()
    {
        super();

        $Noise.setSeed(0);   

        for (let z = 0; z < 10; z++)
        {
            for (let x = 0; x < 10; x++)
            {
                let cube = new Building();
                v3setXYZ(cube.pos, 2.0 * x - 9.0, 0.0, 2.0 * z - 9);
                v4setRGBA(cube.color, $Noise.random(0.5) + 0.5, $Noise.random(0.5) + 0.5, $Noise.random(0.5) + 0.5, 1.0);
                cube.scale[1] = $Noise.random(7.0) + 1.0;

                this.worldRoot.addChild(cube);
            }
        }

        //this.cube = new SpinningCube();
        //this.worldRoot.addChild(this.cube);

        //this.sceneCamera = new GymbalCamera();
        //this.sceneCamera = new FreeAxisNoClipCamera();
        this.sceneCamera = new OrbitCamera();
        v3setXYZ(this.sceneCamera.orbitPoint, 0.0, 10.0, 0.0);
        this.sceneCamera.distance = 20.0;
        //this.sceneCamera.rotateSpeed = 2.0;
        //this.sceneCamera = new SceneNode();
        v3setXYZ(this.sceneCamera.pos, 0.0, 10.0, 20.0);

        //v3setXYZ(this.sceneCamera.pos, 0.0, 0.0, -10.0);
        this.simRoot.addChild(this.sceneCamera);
    }

    load()
    {
        super.load();
    }

    start()
    {
        super.start();
    }
}

// @end
