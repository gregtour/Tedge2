// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:BlanketNode
// after:(SceneNode)
// include:(v3new,v3newXYZ)
// include:(v3setXYZ,v3setV)
// include:(v3eqSub)
// include:(v3norm)
// include:(v3addScaled)
// include:(v3scale)
// include:(v3dot)
// }

class BlanketNode extends SceneNode
{
    constructor(name)
    {
        super(name);

        this.solidContacts = [];
        this.constraints = [];

        this.gravity = v3newXYZ(0.0, -1.5, 0.0);
        this.springForce = v3newXYZ(0.0, 0.0, 0.0);
    }

    addSolidContact(solid)
    {
        this.solidContacts.push(solid);
    }

    addLinearConstraint(body)
    {
        this.constraints.push(body);
    }

    clearForces()
    {
        v3setXYZ(this.springForce, 0.0, 0.0, 0.0);
    }

    resolveConstraints(dt)
    {
        const k = 0.2;

        const minDist = 0.195;
        const maxDist = 0.205;
        //const minDistSqr = minDist * minDist;
        //const maxDistSqr = maxDist * maxDist;

        let delta = v3new();
        let v = v3new();

        for (let constraint of this.constraints)
        {
            v3eqSub(delta, constraint.pos, this.pos);
            //let distSqr = v3len2(delta);
            let dist1 = v3norm(delta);

            if (dist1 > maxDist)
            {
                // non stretching constraint
                v3addScaled(this.pos, delta, 0.5 * (dist1 - maxDist));
                v3addScaled(constraint.pos, delta, -0.5 * (dist1 - maxDist));

                // arrest velocity
                
                v3setV(v, this.vel);
                let v1 = v3norm(v);
                v3addScaled(this.vel, delta, -2.0 * dt * v1 * v3dot(v, delta));
                v3setV(v, constraint.vel);
                let v2 = v3norm(v);
                v3addScaled(constraint.vel, delta, -2.0 * dt * v2 * v3dot(v, delta));
                
                //v3addScaled(this.springForce, delta, k);

                // spring force together
                //v3addScaled(this.springForce, delta, k * 0.5 * (dist1 - maxDist));
                //v3addScaled(constraint.springForce, delta, k * -0.5 * (dist1 - maxDist));
            }
            /*
            else if (dist1 < minDist)
            {
                // non intersection constraint
                v3addScaled(this.pos, delta, 0.5 * (dist1 - minDist));
                v3addScaled(constraint.pos, delta, -0.5 * (dist1 - minDist));

                // spring force apart
                //v3addScaled(this.springForce, delta, k * 0.5 * (dist1 - minDist));
                //v3addScaled(constraint.springForce, delta, k * -0.5 * (dist1 - minDist));
            }
            */
        }
    }

    resolveSolidContacts(dt)
    {
        let delta = v3new();

        for (let contact of this.solidContacts)
        {
            v3eqSub(delta, this.pos, contact.pos);
            //let distSqr = v3len2(delta);
            let desiredDist = /*this.scale[0] +*/ 0.04 + contact.scale[0];
            //let desiredDistSqr = desiredDist * desiredDist;

            let actualDist = v3norm(delta);

            if (Math.abs(actualDist - desiredDist) < 5e-3)
            {
                // restoring force against gravity
                v3addScaled(this.springForce, this.gravity, Math.min(v3dot(this.gravity, delta), 0.0))
            }

            if (actualDist < desiredDist)
            {
                // non-intersection
                v3addScaled(this.pos, delta, (desiredDist - actualDist));
                
                // kinetic dissipation
                v3addScaled(this.vel, delta, -v3dot(this.vel, delta));

                // surface friction
                v3scale(this.vel, 1.0 - 0.05 * dt);
            }
        }

        // ground plane
        if (this.pos[1] < 0.0) 
        {
            this.pos[1] = 0.0;
            this.vel[1] = 0.0;

            // surface friction
            //v3scale(this.vel, 1.0 - 0.99 * dt);
            v3scale(this.vel, 0.0);
        }
    }

    update(dt)
    {
        v3addScaled(this.vel, this.springForce, dt);
        v3addScaled(this.vel, this.gravity, dt);
        v3addScaled(this.pos, this.vel, dt);

        // drag to reduce energy
        v3addScaled(this.vel, this.vel, -dt * 0.15);

        super.update(dt);
    }

    draw()
    {

    }
}

// @end

// @build {
// class:Blanket
// after:(SceneNode)
// include:(MeshPrimitives,MeshGenerator,TextureGenerator,TextureShader)
// include:(BlanketNode)
// include:(v3setXYZ)
// }

class Blanket extends SceneNode
{
    constructor(name)
    {
        super(name);

        this.GRID_WIDTH = 11;
        this.GRID_DEPTH = 11;

        this.nodeGrid = [];

        this.maxLen = 0.2;
        this.maxLenSqr = this.maxLen * this.maxLen;

        for (let x = 0; x < this.GRID_WIDTH; x++)
        {
            let n = this.nodeGrid.length;
            this.nodeGrid.push([]);

            for (let z = 0; z < this.GRID_DEPTH; z++)
            {
                let xx = 0.5 + x - (this.GRID_WIDTH / 2);
                let zz = -0.4 + z - (this.GRID_DEPTH / 2);
                let p = new BlanketNode("Point");
                v3setXYZ(p.pos, 0.2 * xx, 3.0, 0.2 * zz);
                v3setXYZ(p.scale, 0.05, 0.05, 0.05);
                this.nodeGrid[n].push(p);
                
                this.addChild(p);
            }
        }

        for (let x = 0; x < this.GRID_WIDTH; x++)
        {
            for (let z = 0; z < this.GRID_DEPTH; z++)
            {
                let node = this.nodeGrid[x][z];
                if (x > 0) {
                    node.addLinearConstraint(this.nodeGrid[x-1][z]);
                }
                if (z > 0) {
                    node.addLinearConstraint(this.nodeGrid[x][z-1]);
                }
                if (x < this.nodeGrid.length - 1) 
                {
                    node.addLinearConstraint(this.nodeGrid[x+1][z]);
                }
                if (z < this.nodeGrid[x].length - 1)
                {
                    node.addLinearConstraint(this.nodeGrid[x][z+1]);
                }
            }
        }
    }

    load()
    {
        this.mesh = MeshGenerator.create(function (vertex, uv, x, z) {
            return;
        }, {
            name: "ClothBlanket",
            method: "PLANE",
            xsteps: this.GRID_WIDTH - 1,
            zsteps: this.GRID_DEPTH - 1,
            bufferMode: $3D.gl.DYNAMIC_DRAW,
            doubleSided: true
        });

        this.texture = TextureGenerator.create(function (x, y) {
            let c = 20 * Math.sin(x * 32.0) * Math.cos(y * 32.0);
            let g = 150 + c;
            return [0.7 * g, 0.8 * g, 1.0 * g];
        });

        // this.shader = Shader.create(Shader);
        this.shader = Shader.create(TextureShader);
        // this.shader = Shader.create(NormalTestShader);
        // this.shader = Shader.create(NormalColorShader);

        this.scene.asset(this.mesh);
        this.scene.asset(this.texture);
        this.scene.asset(this.shader);

        let debugRender = true;

        let pointMesh, pointShader;

        if (debugRender) 
        {
            pointMesh = MeshPrimitives.create(MeshPrimitives.ICOSAHEDRON);
            pointShader = Shader.create(Shader);

            this.scene.asset(pointMesh);
            this.scene.asset(pointShader);

            for (let x = 0; x < this.nodeGrid.length; x++)
            {
                for (let z = 0; z < this.nodeGrid[x].length; z++)
                {
                    let node = this.nodeGrid[x][z];
                    node.mesh = pointMesh;
                    node.shader = pointShader;
                }
            }
        }
    }

    addSolidContact(b)
    {
        this.walk(function (child) {
            if (child.addSolidContact) {
                child.addSolidContact(b);
            }
        }, DEFAULT, true);
    }

    update(dt)
    {
        super.update(dt);

        this.walk(function (child) {
            child.clearForces();
        }, DEFAULT, true);

        this.walk(function (child) {
            child.resolveConstraints(dt);
        }, DEFAULT, true);

        this.walk(function (child) {
            child.resolveSolidContacts(dt);
        }, DEFAULT, true);

        this.updateBlanketMesh();
    }

    updateBlanketMesh()
    {
        let v = 0;
        for (let x = 0; x < this.GRID_WIDTH; x++)
        {
            for (let z = 0; z < this.GRID_DEPTH; z++)
            {
                let np = this.nodeGrid[z][x].pos;
                this.mesh.geometry.vertices[v] = np[0];
                this.mesh.geometry.vertices[v+1] = np[1];
                this.mesh.geometry.vertices[v+2] = np[2];
                v += 3;
            }
        }
        this.mesh.updateBuffer();
    }

    draw()
    {
        // this.mesh.computeSmoothNormals();


        super.draw();
    }
}

// @end

// @build {
// class:ClothDemoScene
// after:(Scene)
// include:($Noise,SceneNode,Blanket)
// include:(MeshGenerator,NormalTestShader)
// include:(ChessPiece)
// include:(v3setXYZ)
// include:(v4setRGBA)
// }


class ClothDemoScene extends Scene
{
    constructor()
    {
        super();

        $Noise.setSeed(0);

        this.blanket = new Blanket(); // SceneNode("Blanket");

        this.sphereNode = new SceneNode("SphereNode");
        const sphereScale = 1.1;
        v3setXYZ(this.sphereNode.pos, 0.0, 1.3, 0.0);
        v3setXYZ(this.sphereNode.scale, sphereScale, sphereScale, sphereScale);

        this.blanket.addSolidContact(this.sphereNode);

        this.ground = new SceneNode("Ground");
        v3setXYZ(this.ground.origin, 0.0, 1.0, 0.0);
        v3setXYZ(this.ground.scale, 10.0, 1.0, 10.0);
        v3setXYZ(this.ground.pos, 0.0, -0.02, 0.0);
        v4setRGBA(this.ground.color, 0.2, 0.2, 0.2, 1.0);

        this.sceneCamera = new OrbitCamera();
        this.sceneCamera.distance = 10.0;
        this.sceneCamera.pitch = 30.0;

        this.simRoot.addChild(this.sceneCamera);
        this.worldRoot.addChild(this.sphereNode);
        this.worldRoot.add(this.blanket);
        this.worldRoot.add(this.ground);
    }

    load()
    {
        super.load();

        let sphere = MeshGenerator.create(function() {}, {
            name: "Sphere",
            method: "SPHERE",
            subdivisions: 3
        });
        //let king = ChessPiece.kingMesh();

        this.sphereNode.mesh = sphere;
        this.sphereNode.shader = Shader.create(NormalTestShader);

        this.ground.mesh = MeshPrimitives.create(MeshPrimitives.CUBE);
        this.ground.shader = Shader.create(Shader);

        this.asset(this.ground.shader);
        this.asset(this.ground.mesh);
        this.asset(this.sphereNode.shader);
        this.asset(sphere);
    }

    start()
    {
        super.start();
    }
}

// @end
