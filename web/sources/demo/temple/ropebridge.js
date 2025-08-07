// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:Plank
// after:SceneNode
// include:(Shader,NormalColorShader)
// include:(MeshLoader,TextureGenerator)
// include:(TextureViewerScene)
// include:(v3setXYZ,v3multiply,v3newXYZ)
// }

class RopePlayer extends SceneNode
{
    constructor()
    {
        super();

        this.speed = 2.0;

        this.hat = new SceneNode("PlayerHat");
        this.hat.relative = true;
        v3setXYZ(this.hat.pos, 0.0, 2.0, 0.0);

        this.add(this.hat);
    }

    load()
    {
        this.shader = Shader.create(NormalColorShader);
        const capsuleScale = v3newXYZ(0.5, 2.0, 0.5);
        this.mesh = MeshGenerator.create(
            function (v, uv, x, z)
            {
                v3multiply(v, capsuleScale)
            },
            {
                name: "PlayerCapsule",
                method: MeshGenerator.METHOD_CYLINDER
            }
        );

        this.hat.shader = this.shader;
        this.hat.mesh = MeshGenerator.create(
            function (v, uv, x, z)
            {
                v3multiply(v, v3newXYZ(1.01-z, 1.0, 1.01-z));
            },
            {
                name: "PlayerCapsuleHat",
                method: MeshGenerator.METHOD_CYLINDER,
                xsteps: 6, zsteps: 3
            }
        );

        this.scene.asset(this.shader);
        this.scene.asset(this.mesh);
        this.scene.asset(this.hat.mesh);
    }

    update(dt) 
    {
        if ($Input.keysHeld([$Input.CONSTANTS.K_RIGHT, $Input.CONSTANTS.K_D])) 
        {
            this.pos[0] += this.speed * dt;
        }
        if ($Input.keysHeld([$Input.CONSTANTS.K_LEFT, $Input.CONSTANTS.K_A])) 
        {
            this.pos[0] -= this.speed * dt;
        }

        super.update(dt);
    }
}

// @end


// @build {
// class:Plank
// after:SceneNode
// include:(Shader,TextureShader)
// include:(MeshLoader,TextureGenerator)
// include:(TextureViewerScene)
// include:(v3new,v3newXYZ)
// include:(v3eqScaled,v3addScaled)
// }

class Plank extends SceneNode
{
    constructor()
    {
        super();
        v3setXYZ(this.origin, 0.0, 1.00, 0.0);
        v3setXYZ(this.scale, 0.4, 0.20, 3.0);
        this.accel = v3new();
        this.force = v3newXYZ(0.0, 0.0, 0.0);
        this.mass = 1.0;
        this.drag = 1.5;
        this.anchored = false;
    }

    update(dt)
    {
        if (!this.anchored) 
        {
            v3eqScaled(this.accel, this.force, (1.0/this.mass));
            v3addScaled(this.vel, this.accel, dt);
            v3addScaled(this.pos, this.vel, dt);
            v3addScaled(this.vel, this.vel, -this.drag * dt);
        }

        super.update(dt);
    }

    load()
    {
        this.shader = Shader.create(TextureShader);
        this.mesh = MeshLoader.create("cube.obj");
        this.texture = TextureGenerator.create(TextureViewerScene._Wood, {
            name: "PlankTex",
            size: 64
        });

        this.mesh = this.scene.asset(this.mesh);
        this.texture = this.scene.asset(this.texture);
        this.shader = this.scene.asset(this.shader);
    }
}

// @end

// @build {
// class:RopeBridgeScene
// after:(Scene)
// include:(Plank)
// include:(RopePlayer)
// include:(InspectCamera)
// include:(v3setXYZ,v3new)
// include:(v3eqSub)
// include:(v3len,v3norm,v3dot)
// include:(v3addScaled)
// }

class RopeBridgeScene extends Scene
{
    constructor()
    {
        super();

        this.planks = [];
        this.springs = [];

        this.numPlanks = 10;
        let prevPlank = null;
        
        for (let i = 1; i <= this.numPlanks; i++) 
        {
            let plank = new Plank();
            let x = i - 0.5 * (this.numPlanks + 1.0);
            let y = 0.05 * x*x;
            let z = 0.0
            v3setXYZ(plank.pos, x, y, z);
            if (prevPlank !== null) 
            {
                this.linkPlanks(prevPlank, plank);
            }
            plank.anchored = (i === 1 || i == this.numPlanks);
            prevPlank = plank;
            this.worldRoot.add(plank);
            this.planks[i] = plank;
        }

        this.player = new RopePlayer();
        v3setXYZ(this.player.pos, -5.0, 2.0, 0.0);
        this.worldRoot.add(this.player);

        this.sceneCamera = new InspectCamera();
        this.sceneCamera.zoom = 18.0;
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

    linkPlanks(a, b)
    {
        let dist = v3new();
        v3eqSub(dist, a.pos, b.pos);
        let d = v3len(dist);
        this.springs.push({a: a, b: b, d: 0.5, k: 15.0});
    }

    update(dt)
    {
        let px = this.player.pos[0];
        let idx = Math.floor(px + 0.5 * (this.numPlanks + 1.0) + 0.5);
        if (idx <= 1) idx = 1;
        if (idx >= this.numPlanks) idx = this.numPlanks;

        for (let plankIdx = 1; plankIdx <= this.numPlanks; plankIdx++)
        {
            let plank = this.planks[plankIdx];
            let weight = -1.0;
            if (plankIdx === idx) 
            {
                weight -= 1.0;
            }
            v3setXYZ(plank.force, 0.0, weight, 0.0);
        }

        let delta = v3new();
        for (let spring of this.springs)
        {
            v3eqSub(delta, spring.a.pos, spring.b.pos);
            let d2 = v3dot(delta, delta);

            if (d2 > (spring.d * spring.d))
            {
                let d = v3norm(delta);
                let rf = spring.k * (spring.d - d);
                if (!spring.a.anchored && !spring.b.anchored) 
                {
                    // rf = 0.5 * rf;
                }
                v3addScaled(spring.a.force, delta, rf);
                v3addScaled(spring.b.force, delta, -rf);
            }
        }

        super.update(dt);

        this.player.pos[1] = this.planks[idx].pos[1];
    }

    draw()
    {
        super.draw();
    }
}

// @end
