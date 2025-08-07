// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:SDFDemoScene
// after:(Scene)
// include:($Noise,SceneCamera,SpinningMesh)
// include:(MeshPrimitives,MeshGenerator)
// include:(TextureLoader,NormalTestShader,NormalTextureShader)
// include:(RectNode,TextNode)
// include:(vec3,vec4,quat,mat4)
// include:(TimerNode)
// include:(SDF)
// }

function knightChess()
{
    //let cone = new SDFCone(0.0, 0.0, 0.0, 1.0, 3.0);
    let neck = SDF.union(
        new SDFAffineTransform(
            new SDFCylinder(0.0, 0.0, 0.0, 0.25, 1.5),
            v3newXYZ(0.0, 1.2, -0.2),
            quatNewDegXYZ(-17.0, 0.0, 0.0)
        ),
        new SDFAffineTransform(
            new SDFCylinder(0.0, 0.0, 0.0, 0.25, 1.5),
            v3newXYZ(0.0, 1.2, -0.10),
            quatNewDegXYZ(-19.0, 0.0, 0.0)
        ),
        0.1);

    let snout = new SDFAffineTransform(
        new SDFCylinder(0.0, 0.0, 0.0, 0.24, 0.9),
        v3newXYZ(0.0, 2.0, 0.0),
        quatNewDegXYZ(-70.0, 0.0, 0.0)
    );

    let mane1 = new SDFAffineTransform(
        new SDFBox(0.0, 0.0, 0.0, 0.10, 0.8, 0.4),
        v3newXYZ(0.0, 1.5, -0.4),
        quatNewDegXYZ(-14.0, 0.0, 0.0)
    );
    let mane2 = new SDFAffineTransform(
        new SDFBox(0.0, 0.0, 0.0, 0.10, 0.8, 0.4),
        v3newXYZ(0.0, 2.10, -0.4),
        quatNewDegXYZ(14.0, 0.0, 0.0)
    );

    let nose = SDF.subtract(
        new SDFSphere(0.0, 1.85, 0.45, 0.24),
        SDF.union(
            new SDFSphere(-0.1, 1.88, 0.63, 0.06),
            new SDFSphere( 0.1, 1.88, 0.63, 0.06)
        ),
        0.1
    );

    let head = SDF.union(
        SDF.subtract(
            new SDFSphere(0.0, 2.0, -0.2, 0.40),
            SDF.union(
                new SDFSphere(-0.29, 2.12, -0.15, 0.12),
                new SDFSphere( 0.29, 2.12, -0.15, 0.12)
            ),
            0.005),
        SDF.union(
            new SDFSphere(-0.28, 2.14, -0.15, 0.09),
            new SDFSphere( 0.28, 2.14, -0.15, 0.09)
        )
    );


    let ear = new SDFBox(0.0, 0.0, 0.0, 0.10, 0.15, 0.15);
    let ear1 = new SDFAffineTransform(
        ear,
        v3newXYZ(0.22, 2.4, -0.22),
        quatNewDegXYZ(45.0, 0.0, 0.0));
    let ear2 = new SDFAffineTransform(
        ear,
        v3newXYZ(-0.22, 2.4, -0.22),
        quatNewDegXYZ(45.0, 0.0, 0.0));
    //SDF.union(cone, cutbox);

    let bevel = SDF.union(
                new SDFCylinder(0.0, 0.05, 0.0, 0.8, 0.10),
                new SDFCylinder(0.0, 0.15, 0.0, 0.7, 0.10)
    );

    let base = 
        SDF.union(
                SDF.union(
                    new SDFCylinder(0.0, 0.25, 0.0, 0.7, 0.10),
                    new SDFCylinder(0.0, 0.35, 0.0, 0.6, 0.10),
                    0.1
                ),
                SDF.union(
                    new SDFCylinder(0.0, 0.45, 0.0, 0.6, 0.10),
                    new SDFCylinder(0.0, 0.65, 0.0, 0.45, 0.20),
                    0.2
                ),
                0.3
            );

    let shape = 
        SDF.union(
            bevel,
            SDF.union(
                base,
                SDF.union(
                    SDF.union(
                        SDF.union(
                            neck,
                            SDF.union(mane1, mane2, 0.2)
                        ),
                        SDF.union(snout, nose, 0.2)
                    ),
                    SDF.union(head, SDF.union(ear1, ear2)),
                    0.2
                ),
                0.3
            )
        );


    return shape;
}

function knightChessSmooth()
{
    //let cone = new SDFCone(0.0, 0.0, 0.0, 1.0, 3.0);
    let neck = SDF.smoothUnion(
        new SDFAffineTransform(
            new SDFCylinder(0.0, 0.0, 0.0, 0.25, 1.5),
            v3newXYZ(0.0, 1.2, -0.2),
            quatNewDegXYZ(-17.0, 0.0, 0.0)
        ),
        new SDFAffineTransform(
            new SDFCylinder(0.0, 0.0, 0.0, 0.25, 1.5),
            v3newXYZ(0.0, 1.2, -0.10),
            quatNewDegXYZ(-19.0, 0.0, 0.0)
        ),
        0.1);

    let snout = new SDFAffineTransform(
        new SDFCylinder(0.0, 0.0, 0.0, 0.24, 0.9),
        v3newXYZ(0.0, 2.0, 0.0),
        quatNewDegXYZ(-70.0, 0.0, 0.0)
    );

    let mane1 = new SDFAffineTransform(
        new SDFBox(0.0, 0.0, 0.0, 0.10, 0.8, 0.4),
        v3newXYZ(0.0, 1.5, -0.4),
        quatNewDegXYZ(-14.0, 0.0, 0.0)
    );
    let mane2 = new SDFAffineTransform(
        new SDFBox(0.0, 0.0, 0.0, 0.10, 0.8, 0.4),
        v3newXYZ(0.0, 2.10, -0.4),
        quatNewDegXYZ(14.0, 0.0, 0.0)
    );

    let nose = SDF.subtract(
        new SDFSphere(0.0, 1.85, 0.45, 0.24),
        SDF.union(
            new SDFSphere(-0.1, 1.88, 0.63, 0.06),
            new SDFSphere( 0.1, 1.88, 0.63, 0.06)
        ),
        0.1
    );

    let head = SDF.union(
        SDF.smoothSubtract(
            new SDFSphere(0.0, 2.0, -0.2, 0.40),
            SDF.union(
                new SDFSphere(-0.29, 2.12, -0.15, 0.12),
                new SDFSphere( 0.29, 2.12, -0.15, 0.12)
            ),
            0.005),
        SDF.union(
            new SDFSphere(-0.28, 2.14, -0.15, 0.09),
            new SDFSphere( 0.28, 2.14, -0.15, 0.09)
        )
    );


    let ear = new SDFBox(0.0, 0.0, 0.0, 0.10, 0.15, 0.15);
    let ear1 = new SDFAffineTransform(
        ear,
        v3newXYZ(0.22, 2.4, -0.22),
        quatNewDegXYZ(45.0, 0.0, 0.0));
    let ear2 = new SDFAffineTransform(
        ear,
        v3newXYZ(-0.22, 2.4, -0.22),
        quatNewDegXYZ(45.0, 0.0, 0.0));
    //SDF.union(cone, cutbox);

    let bevel = SDF.union(
                new SDFCylinder(0.0, 0.05, 0.0, 0.8, 0.10),
                new SDFCylinder(0.0, 0.15, 0.0, 0.7, 0.10)
    );

    let base = 
        SDF.smoothUnion(
                SDF.smoothUnion(
                    new SDFCylinder(0.0, 0.25, 0.0, 0.7, 0.10),
                    new SDFCylinder(0.0, 0.35, 0.0, 0.6, 0.10),
                    0.1
                ),
                SDF.smoothUnion(
                    new SDFCylinder(0.0, 0.45, 0.0, 0.6, 0.10),
                    new SDFCylinder(0.0, 0.65, 0.0, 0.45, 0.20),
                    0.2
                ),
                0.3
            );

    let shape = 
        SDF.union(
            bevel,
            SDF.smoothUnion(
                base,
                SDF.smoothUnion(
                    SDF.union(
                        SDF.union(
                            neck,
                            SDF.smoothUnion(mane1, mane2, 0.2)
                        ),
                        SDF.smoothUnion(snout, nose, 0.2)
                    ),
                    SDF.union(head, SDF.union(ear1, ear2)),
                    0.2
                ),
                0.3
            )
        );


    return shape;
}

function coolObject()
{
    let sphere = new SDFSphere(0.0, 0.0, 0.0, 1.0);
    let box = new SDFBox(0.0, 0.0, 0.0, 1.5, 1.5, 1.5);
    let column = new SDFCylinder(0.0, 0.0, 0.0, 0.5, 2.0);

    let origin = v3newXYZ(0.0, 0.0, 0.0);
    let rot1 = quatNew();
    let rot2 = quatNew();
    let rot3 = quatNew();
    quatSetDegXYZ(rot1, 0.0, 0.0, 0.0);
    quatSetDegXYZ(rot2, 90.0, 0.0, 0.0);
    quatSetDegXYZ(rot3, 0.0, 90.0, 90.0);

    let pillar1 = new SDFAffineTransform(column, origin, rot1);
    let pillar2 = new SDFAffineTransform(column, origin, rot2);
    let pillar3 = new SDFAffineTransform(column, origin, rot3);

    let object = SDF.subtract(
        SDF.intersect(sphere, box),
        SDF.union(pillar1, SDF.union(pillar2, pillar3)));

    return object;
}


class SDFDemoScene extends Scene
{
    constructor()
    {
        super();

        this.sceneCamera = new SceneCamera();
        this.sceneCamera.pos[2] = 3.0;
        this.simRoot.add(this.sceneCamera);

        this.previewNode = new SceneNode("PreviewCube");
        
        v3setXYZ(this.previewNode.pos, 0.0, 0.0, 0.5);
        this.blendRoot.add(this.previewNode);

        this.previewNode.texture = null;

        this.time = 0.0;
        this.frameCounter = 0;
        this.frameSkip = 3;

        this.sdfSphere1 = new SDFSphere(0.0, 1.0, 0.0, 1.2);
        this.sdfSphere2 = new SDFSphere(0.0, 0.0, 0.0, 0.8);
        this.sdfBox = new SDFBox(0.0, 0.0, 0.0, 1.5, 1.5, 1.5);
        this.sdfCylinder = new SDFCylinder(0.0, 0.0, 0.0, 0.7, 3.0);
        this.sdfTorus = new SDFTorus(0.0, 0.0, 0.0, 3.0, 1.0);

        this.sdfMixed = SDF.smoothUnion(this.sdfSphere1, this.sdfSphere2, 0.2);
        //let mixed_shape = sdf_subtraction(base_sphere, base_cylinder);
        //let mixed_shape = sdf_intersection(base_box, base_sphere);

        this.sdfMainPos = v3newXYZ(0.0, -2.0, 5.0);
        this.sdfMainRot = quatNew();
        this.sdfMain = new SDFAffineTransform(
            //this.sdfMixed,
            //this.sdfTorus,
            //coolObject(),
            knightChess(),
            this.sdfMainPos,
            this.sdfMainRot
        );

        this.renderRoutine = this.createRenderRoutine(this.sdfMain);
        //this.renderRoutine = this.createRenderRoutine(coolObject());
    }

    load()
    {
        this.previewNode.mesh = this.asset(MeshPrimitives.create(MeshPrimitives.QUAD));
        this.previewNode.shader = this.asset(Shader.create(TextureShader));

        super.load();
    }

    update(dt)
    {
        this.time += dt;

        if (this.frameCounter === 0) 
        {
            
            quatSetDegXYZ(this.sdfMainRot, 
                0.0, 120.0 + 15.0 * this.time, 0.0);
            this.sdfMain.setTranslationRotation(this.sdfMainPos, this.sdfMainRot);
            
            //this.sdfSphere1.setPos(Math.sin(this.time), 0.0, 0.0);

            this.renderFrame();
        }

        this.frameCounter = (this.frameCounter + 1) % this.frameSkip;

        super.update(dt);
    }

    renderFrame()
    {
        this.previewNode.texture = TextureGenerator.create(this.renderRoutine, {
            size: 128,
        });
    }

    createRenderRoutine(sdf)
    {
        let origin = v3newXYZ(0.0, 0.0, -1.5);
        let point = v3new();
        let ray = v3new();

        return function (x, y)
        {
            v3setXYZ(point, x - 0.5, 0.5 - y, 0.0);
            v3eqSub(ray, point, origin);

            let result = SDF.raymarch(sdf, point, ray);

            if (result !== null) {
                let norm = SDF.normal(sdf, result);
                return [
                    (127 * norm[0] + 127) | 0,
                    (127 * norm[1] + 127) | 0,
                    (127 * norm[2] + 127) | 0,
                    255];
            }
            else
            {
                return [0, 0, 0, 0];
            }
        }
    }

    testSDF(point)
    {
        // sphere of radius 1.0 at (0, 0, 5)
        // @define:SPHERE_X [0.0]
        // @define:SPHERE_Y [0.0]
        // @define:SPHERE_Z [5.0]
        // @define:SPHERE_R [1.0]

        let dx = (point[0] - SPHERE_X);
        let dy = (point[1] - SPHERE_Y);
        let dz = (point[2] - SPHERE_Z);

        return (Math.sqrt(dx*dx + dy*dy + dz*dz) - SPHERE_R);
    }
}

// @end
