// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:TeamDuckLabsScene
// after:(Scene)
// include:($Noise,SceneCamera,SpinningMesh)
// include:(MeshPrimitives,MeshGenerator)
// include:(TextureLoader,NormalTestShader,NormalTextureShader)
// include:(RectNode,TextNode)
// }

class TeamDuckLabsScene extends Scene
{
    constructor()
    {
        super();

        $Noise.setSeed(0);

        this.sceneCamera = new SceneCamera();
        v3setXYZ(this.sceneCamera.pos, 0.0, 0.0, 2.0);

        this.fractal = new SpinningMesh("Fractal");
        v3setXYZ(this.fractal.rotSpeed, 0.0, 0.0, 2.0);
        v3setXYZ(this.fractal.pos, 0.0, 0.0, -12.0);
        v3setXYZ(this.fractal.scale, 10.0, 10.0, 10.0);
        v4setRGBA(this.fractal.color, 0.3, 0.3, 0.6, 1.0);

        this.sphere = new SpinningMesh("Sphere");
        v3setXYZ(this.sphere.rotSpeed, 0.0, 40.0, 0.0);
        v3setXYZ(this.sphere.pos, 4.0, 1.0, -10.0);

        this.terrain = new SpinningMesh("Terrain");
        v3setXYZ(this.terrain.origin, 5.0, 1.0, 5.0);
        v3setXYZ(this.terrain.scale, 0.3, 0.3, 0.3);
        v3setXYZ(this.terrain.rotSpeed, 0.0, 40.0, 0.0);
        v3setXYZ(this.terrain.pos, 0.0, 1.0, -10.0);

        this.burr = new SpinningMesh("Burr");
        v3setXYZ(this.burr.rotSpeed, 10.0, 40.0, 0.0);
        v3setXYZ(this.burr.pos, -4.0, 1.0, -10.0);
        v3setXYZ(this.burr.scale, 1.0, 0.5, 1.0);

        this.text = new TextNode("text");
        this.text.setSize(0.0, 0.0, 200.0, 20.0);
        this.text.updateText("Team Duck Labs");
        // v4setRGBA(this.text.color, 1.0, 0.0, 0.0, 1.0);

        this.fluidSim = new RectNode("fluidsim");
        //v3setXYZ(fluidSim.pos, 0.0, -1.5, 6.0);
        this.fluidSim.setSize($3D.screenWidth/2.0 - 100.0, $3D.screenHeight - 220.0, 200.0, 200.0);

        this.simRoot.addChild(this.sceneCamera);
        this.worldRoot.addChild(this.fractal);
        this.worldRoot.addChild(this.sphere);
        this.worldRoot.addChild(this.terrain);
        this.worldRoot.addChild(this.burr);
        this.uxRoot.addChild(this.text);
        this.uxRoot.addChild(this.fluidSim);
    }

    load()
    {
        this.fractal.mesh = MeshPrimitives.create(MeshPrimitives.QUAD);
        this.fractal.shader = Shader.create(Shader);

        this.sphere.mesh = MeshPrimitives.create(MeshPrimitives.ICOSAHEDRON); //MeshLoader.create("cube.obj");
        this.sphere.mesh = this.sphere.mesh.clone();
        this.sphere.mesh.buffer();

        this.asset(this.sphere.mesh);
        
        //sphere.shader = Shader.create(Shader);
        this.sphere.shader = this.asset(Shader.create(NormalTestShader));

        let perlin = $Noise.perlinSampler(10, 10, 5);
        this.terrain.mesh = MeshGenerator.create(function (vertex, uv, x, z) {
            //vertex[1] = $Noise.random(5.0);
            vertex[1] = perlin(x * 0.1, z * 0.1);
        }, {
            name: "LabsTerrainExample",
            method: "PLANE",
            xsteps: 10,
            zsteps: 10
        });
        perlin = null;

        this.terrain.mesh = this.terrain.mesh.clone();
        this.terrain.mesh.deindex();
        this.terrain.mesh.computeFlatNormals();
        this.terrain.mesh.buffer();
        this.asset(this.terrain.mesh);

        //MeshPrimitives.create(MeshPrimitives.QUAD);
        this.terrain.shader = this.asset(Shader.create(NormalColorShader));

        this.burr.mesh = MeshGenerator.create(function (vertex, uv, x, z) {
            return;
        }, {
            name: "StickleBurr",
            method: "CYLINDER",
            xsteps: 12,
            zsteps: 2
        });

        this.burr.mesh = this.burr.mesh.clone();
        this.burr.mesh.deindex();
        this.burr.mesh.computeFlatNormals();
        this.burr.mesh.buffer();
        this.asset(this.burr.mesh);

        //MeshLoader.create("cube.obj");
        this.burr.shader = this.asset(Shader.create(NormalTextureShader));
        this.burr.texture = this.asset(TextureLoader.create("test.png"));

        super.load();
    }
}

// @end
