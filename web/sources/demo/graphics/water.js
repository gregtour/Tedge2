// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:WaterWaves
// after:SceneNode
// include:MeshGenerator
// include:Shader
// include:NormalTestShader
// }

class WaterWaves extends SceneNode
{
    constructor()
    {
        super();

        this.XSIZE = 20;
        this.ZSIZE = 20;
        this.time = 0.0;
        v4setRGBA(this.color, 0.2, 0.25, 0.95, 0.80);
        v3setXYZ(this.origin, 0.5 * this.XSIZE, 0.0, 0.5 * this.ZSIZE)
    }

    load()
    {
        // this.shader = Shader.create(NormalTestShader);
        this.shader = Shader.create(Shader);
        this.mesh = MeshGenerator.create(function ()
        {
            return;
        }, {
            name: "WaterWaves",
            method: "PLANE",
            xsteps: this.XSIZE - 1,
            zsteps: this.ZSIZE - 1,
            bufferMode: $3D.gl.DYNAMIC_DRAW
        });
        this.mesh.wireframe = true;

        this.scene.asset(this.shader);
        this.scene.asset(this.mesh);
    }

    updateMesh()
    {
        let vi = 0;
        for (let x = 0; x < this.XSIZE; x++)
        {
            for (let z = 0; z < this.ZSIZE; z++)
            {
                let xx = x * 0.7;
                let zz = z * 0.7;
                this.mesh.geometry.vertices[vi+1] = 
                    0.5 * Math.sin(xx + this.time) * Math.cos(zz + this.time);
                vi += 3;
            }
        }
        this.mesh.updateBuffer();
    }

    update(dt)
    {
        this.time += dt;

        super.update(dt);

        this.updateMesh();
    }

    draw()
    {
        super.draw();
    }
}

// @end

// @build {
// class:WaterScene
// after:(Scene)
// include:(WaterWaves)
// include:(InspectCamera)
// }

class WaterScene extends Scene
{
    constructor()
    {
        super();
        let waves = new WaterWaves();
        this.sceneCamera = new InspectCamera();

        this.blendRoot.add(waves);
        this.simRoot.add(this.sceneCamera);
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
        super.update(dt);
    }

    draw()
    {
        super.draw();
    }
}

// @end
