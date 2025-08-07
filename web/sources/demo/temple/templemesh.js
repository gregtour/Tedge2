// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:TempleScene
// after:(Scene)
// include:(SceneNode)
// include:(OrbitCamera,InspectCamera)
// include:(NormalTextureShader)
// include:(MeshPrimitives)
// include:(MeshGenerator,TextureGenerator)
// include:(v3setXYZ)
// include:($Noise)
// }

class TempleScene extends Scene
{
    constructor()
    {
        super();

        //this.sky = new SkyBox("Sky");
        //this.worldRoot.add(this.sky);

        // [-30 30] [-5.5, -0.5] [-30 30]
        this.ground = new SceneNode("Dunes");
        v3setXYZ(this.ground.origin, 60.0, 0.0, 60.0);
        v3setXYZ(this.ground.pos, 0.0, -0.5, 0.0);
        this.worldRoot.add(this.ground);

        this.columns = [];
        // [-9, 9] [0, 10] [-5, 5]
        for (let z = 0; z < 2; z++)
        {
            for (let x = 0; x < 6; x++)
            {
                let n = 6*z + x + 1;
                let column = new SceneNode("Column" + n);
                const xx = (x - 2.5) * 3.0;
                const yy = 0.0;
                const zz = z * 10.0 - 5.0;
                v3setXYZ(column.pos, xx, yy, zz);
                this.columns.push(column);
                this.worldRoot.add(column);
            }
        }

        // [-10, 10] [-2, 0] [-6, 6]
        this.foundation = new SceneNode("Foundation");
        v3setXYZ(this.foundation.scale, 10.4, 1.0, 6.0);
        v3setXYZ(this.foundation.pos, 0.0, -1.0, 0.0);
        this.worldRoot.add(this.foundation);

        // [-10, 10] [10, 11] [-6, 6]
        this.roof = new SceneNode("Roof");
        v3setXYZ(this.roof.origin, 0.0, 0.0, 0.0);
        v3setXYZ(this.roof.scale, 10.0, 1.0, 6.0);
        v3setXYZ(this.roof.pos, 0.0, 10.0, 0.0);
        this.worldRoot.add(this.roof);

        this.sceneCamera = new OrbitCamera();
        this.sceneCamera.distance = 30.0;
        this.sceneCamera.pitch = 20;
        //this.sceneCamera = new InspectCamera();
        this.simRoot.add(this.sceneCamera);
    }

    load()
    {
        $Noise.setSeed(1);

        let shader = Shader.create(NormalTextureShader);

        let boxMesh = MeshPrimitives.create(MeshPrimitives.CUBE);

        let roofMesh = MeshGenerator.create(function (v, uv, theta, y) {
            theta += 0.25 * Math.PI;
            let xx = isNaN(theta) ? 0.0 : Math.cos(theta);
            let yy = isNaN(theta) ? 0.0 : Math.sin(theta);
            let zz = 2.0 * y - 1.0;
            if (Math.abs(xx) < 1e-2) yy += 1.0;
            v[0] = xx;
            v[1] = yy;
            v[2] = zz;
            uv[0] = xx + yy + zz;
            uv[1] = xx - yy - zz;
        }, {
            name: "TempleRoof",
            method: MeshGenerator.METHOD_CYLINDER,
            smoothing: MeshGenerator.SMOOTHING_FLAT,
            xsteps: 4,
            zsteps: 2
        })

        let sandTexture = TextureGenerator.create(function (x,y) {
           let g = $Noise.randint(0, 10);
           let gg = (g * g) | 0;
           let ggg = (2.5 * g) | 0;
           return [255 - g, 255 - gg, ggg];
        });

        let duneMesh = MeshGenerator.create(function (v, uv, x, z) {
            let xx = x/30.0 - 1.0;
            let zz = z/30.0 - 1.0;
            let y = 6.0 * Math.cos(xx * Math.PI) * Math.cos(zz * Math.PI) / (Math.abs(xx)*Math.abs(zz) + 1) - 5;
            v[0] *= 2.0;
            v[1] = (y > 0) ? 0 : y;
            v[2] *= 2.0;
        }, {
            name: "SandDune",
            method: MeshGenerator.METHOD_PLANE,
            xsteps: 60,
            zsteps: 60
        });

        let marbleTexture = TextureGenerator.create(function (x, y) {
           let g = $Noise.randint(0, 10);
           let gg = g * g;
           return [255 - gg, 255 - gg, 255 - gg];
        }, {
            name: "TempleMarbleTex",
            size: 128
        });

        let columnMesh = MeshGenerator.create(function (v, uv, x, y) {
            let s = 1.0;

            if (y <= 0.10) {
                s = 0.80 + 0.20 * Math.cos(Math.PI * 5.0 * y);
            }
            else if (y < 0.90) {
                s = 0.90 + 0.06 * Math.sin(x * 16);
            }
            else {
                s = 0.80 + 0.20 * Math.cos(Math.PI * 5.0 * (1-y));
            }

            v[0] *= s;
            v[1] *= 10.0;
            v[2] *= s;
        }, {
            name: "RomanColumn",
            method: MeshGenerator.METHOD_CYLINDER,
            smoothing: MeshGenerator.SMOOTHING_FLAT,
            xsteps: 32,
            zsteps: 20
        });

        this.ground.mesh = duneMesh;
        this.ground.texture = sandTexture;

        this.foundation.mesh = boxMesh;
        this.foundation.texture = marbleTexture;

        this.roof.mesh = roofMesh;
        this.roof.texture = marbleTexture;

        for (let column of this.columns) {
            column.mesh = columnMesh;
            column.texture = marbleTexture;
        }

        this.walk((child) => {
            child.shader = shader;
        }, DEFAULT, true);

        this.asset(shader);
        this.asset(boxMesh);
        this.asset(roofMesh);
        this.asset(duneMesh);
        this.asset(sandTexture);
        this.asset(marbleTexture);
        this.asset(columnMesh);

        super.load();
    }

    start()
    {
        super.start();

        $Bench.provideSubscenes(["Wireframe", "Solid"]);
    }

    subscene(subscene)
    {
        if (subscene === "Wireframe")
        {
            this.walk((child) => {
                if (child.mesh) {
                    child.mesh.wireframe = true;
                }
            })
        }
        else if (subscene === "Solid")
        {
            this.walk((child) => {
                if (child.mesh) {
                    child.mesh.wireframe = false;
                }
            })
        }
    }
}

// @end
