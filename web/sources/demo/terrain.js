// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:TerrainDemoScene
// after:(Scene)
// include:($Noise,InspectCamera,SpinningMesh)
// include:(MeshGenerator,TextureGenerator)
// include:(NormalTextureShader)
// include:(v3setXYZ,v4setXYZW,v4setRGBA)
// include:(v3eqScaled)
// include:(v3eqSub)
// include:(va3getMinMax)
// requiresFeature:(perlin)
// }

class TerrainDemoScene extends Scene
{
    constructor()
    {
        super("TerrainDemo");

        $Noise.setSeed(1);
        this.perlin = $Noise.perlinSampler(20, 20, 7);

        this.sceneCamera = new InspectCamera();

        this.terrain = new SpinningMesh("Terrain");    
        //v3setXYZ(this.terrain.pos, 0.0, 0.0, 0.0);
        v3setXYZ(this.terrain.scale, 1.0, 1.0, 1.0);
        v4setRGBA(this.terrain.color, 0.1, 0.9, 0.3, 1.0);
        v3setXYZ(this.terrain.rotSpeed, 0.0, 20.0, 0.0);
        v3setXYZ(this.terrain.pos, 0.0, 1.0, -10.0);

        // v3setXYZ(terrain.origin, $3D.temp.vec3);

        //MeshPrimitives.create(MeshPrimitives.QUAD);
        //terrain.shader = Shader.create(NormalTestShader);
        //terrain.shader = Shader.create(NormalColorShader);
        //terrain.shader = Shader.create(TextureShader);

        //v4setXYZW(terrain.shader.uniforms.light1.value, [-0.8, 0.42, 0.42, 0.55]);


        this.simRoot.addChild(this.sceneCamera);
        this.worldRoot.addChild(this.terrain);
    }

    load()
    {
        super.load();

        let perlin = this.perlin;

        this.terrain.mesh = MeshGenerator.create(function (vertex, uv, x, z) {
            //vertex[1] = $Noise.random(5.0);
            vertex[1] = 0.5 * perlin(x * 0.5 + 0.01, z * 0.5 + 0.01) + 0.5 * perlin(x * 0.10 + 5.01, z * 0.10 + 5.01);
            uv[0] *= 10.0;
            uv[1] *= 10.0;
        }, {
            name: "TerrainDemoExample",
            method: "PLANE",
            smoothing: MeshGenerator.SMOOTHING_FLAT,
            xsteps: 40,
            zsteps: 40
        });

        this.terrain.texture = TextureGenerator.create(function (x, y) {
            let c = 10 * perlin(50 * (x + y), 10 * (x - y));
            let g = 110 + c;
            return [g, g, g];
        });

        //this.terrain.mesh = this.terrain.mesh.clone();
        //terrain.mesh.deindex();
        //terrain.mesh.computeFlatNormals();
        //this.terrain.mesh.computeSmoothNormals();
        //this.terrain.mesh.buffer();
        
        const min = v3new();
        const max = v3new();
        va3getMinMax(this.terrain.mesh.geometry.vertices, min, max);

        v3eqSub($3D.temp.vec3, max, min);
        v3eqScaled(this.terrain.origin, $3D.temp.vec3, 0.5);

        this.terrain.shader = Shader.create(NormalTextureShader);

    }

    start()
    {
        super.start();
    }

    draw()
    {
        if (this.terrain.shader.isReady && this.terrain.shader.uniforms.ambient)
        {
            this.terrain.shader.uniforms.ambient.value = 0.35;
            v4setXYZW(this.terrain.shader.uniforms.light1.value, -0.42, 0.80, -0.42, 0.65);
        }

        super.draw();
    }
}

// @end
