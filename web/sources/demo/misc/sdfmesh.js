// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:SDFMeshScene
// after:(Scene)
// include:($Noise,SceneCamera,SpinningMesh)
// include:(MeshPrimitives,MeshGenerator)
// include:(TextureLoader,NormalTestShader,NormalTextureShader)
// include:(RectNode,TextNode)
// include:(vec3,vec4,quat,mat4)
// include:(TimerNode)
// include:(MeshTools)
// include:(SDF)
// include:(SDF2Mesh)
// }

function castle()
{
    let foundation = new SDFBox(0.0, -50, 0.0, 22.0, 100.0, 22.0);

    let walls = SDF.union(
        SDF.union(new SDFBox( 10.0, 5.0,  0.0, 1.0, 10.0, 20.0),
                  new SDFBox(-10.0, 5.0,  0.0, 1.0, 10.0, 20.0)),
        SDF.union(new SDFBox(  0.0, 5.0, 10.0, 20.0, 10.0, 1.0),
                  new SDFBox(  0.0, 5.0,-10.0, 20.0, 10.0, 1.0))
    );

    let doors = SDF.union(
        SDF.union(new SDFBox(5.0, 3.0, 10.0, 3.0, 6.0, 2.0),
                  new SDFBox(5.0, 3.0,-10.0, 3.0, 6.0, 2.0)),
        SDF.union(new SDFBox(10.0, 3.0, 5.0, 2.0, 6.0, 3.0),
                  new SDFBox(-10.0, 3.0, 5.0, 2.0, 6.0, 3.0)));

    let keeps = SDF.union(
        SDF.union(new SDFCylinder(10.0, 8.0, 10.0, 3.0, 16.0),
                  new SDFCylinder(-10.0, 6.0, 10.0, 3.0, 12.0)),
        SDF.union(new SDFCylinder(10.0, 6.0, -10.0, 3.0, 12.0),
                  new SDFCylinder(-10.0, 6.0, -10.0, 3.0, 12.0))
        );

    let castleSDF = SDF.union(
            SDF.subtract(SDF.union(foundation, walls), doors),
            keeps);

    return castleSDF;
}

function widgetSDF()
{
    let sphere = new SDFSphere(0.0, 0.0, 0.0, 1.0);
    //return sphere;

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

function unitCube()
{
    return new SDFBox(0.0, 0.0, 0.0, 2.0, 2.0, 2.0);
}

function unitSphere()
{
    return new SDFSphere(0.0, 0.0, 0.0, 2.0);
}

function donut()
{
    return new SDFTorus(0.0, 0.0, 0.0, 1.0, 0.2);
}

class SDFMeshScene extends Scene
{
    constructor()
    {
        super();

        this.sceneCamera = new InspectCamera();
        this.sceneCamera.zoom = 10.0;
        this.simRoot.add(this.sceneCamera);

        this.previewNode = new SceneNode("PreviewCube");
        this.previewNode.mesh = null; // MeshPrimitives.create(MeshPrimitives.TRIANGLE);
        this.previewNode.texture = null;
        this.worldRoot.add(this.previewNode);

        $Bench.provideSubscenes([
            "Triangle",
            "Monte Carlo Sphere",
            "Shrinkwrap Cube",
            "Donut",
            "Dual Shrinkwrap Widget",
            "Monte Carlo Chess Knight",
            "Shrinkwrap Chess Knight",
            "Resurfaced Shrinkwrap Chess Knight",
            "Hybrid Chess Knight",
            "Castle",
            "Compute Flat Shading",
            "Normal Test Shader",
            "Normal Lighting Shader",
            "Solid",
            "Wireframe"
        ]);

        if ($Input.deviceSupportsTouch()) {
            this.uxRoot.addChild(new MobileOverlay());
        }
    }

    load()
    {

        const SPHERE_SCALE = 5.0;
        this.shrinkwrapSphere = MeshGenerator.create(function (vertex, uv, x, z) {
            vertex[0] *= SPHERE_SCALE;
            vertex[1] *= SPHERE_SCALE;
            vertex[2] *= SPHERE_SCALE;
        }, {
            name: "SDFShrinkwrapSphere",
            method: "SPHERE",
            subdivisions: 3,
            smoothing: MeshGenerator.SMOOTHING_SMOOTH
        }); 

        const CAPSULE_WIDTH = 1.2;
        const CAPSULE_HEIGHT = 5.0;

        this.capsuleEnds = MeshGenerator.create(function (vertex, uv, x, z) {
            vertex[0] *= CAPSULE_WIDTH;
            vertex[1] *= CAPSULE_WIDTH;
            vertex[2] *= CAPSULE_WIDTH;
            if (vertex[1] > 0.0) {
                vertex[1] += CAPSULE_HEIGHT;
            }
        }, {
            name: "SDFCapsuleCaps",
            method: "SPHERE",
            subdivisions: 3,
            smoothing: MeshGenerator.SMOOTHING_SMOOTH
        });        

        this.capsuleHull = MeshGenerator.create(function (vertex, uv, theta, y) {
            vertex[0] *= CAPSULE_WIDTH;
            vertex[1] *= CAPSULE_HEIGHT;
            vertex[2] *= CAPSULE_WIDTH;
            vertex[1] -= 0.1;
        }, {
            name: "SDFCapsuleHull",
            method: "CYLINDER",
            xsteps: 32,
            zsteps: 32,
            smoothing: MeshGenerator.SMOOTHING_SMOOTH,
            uncapped: true
        });

        this.capsuleEnds.deindex();
        this.capsuleHull.deindex();

        this.previewNode.shader = this.asset(Shader.create(NormalTestShader));

        super.load();
    }

    subscene(subscene)
    {
        let newMesh;

        if (subscene === "Triangle")
        {
            newMesh = MeshPrimitives.create(MeshPrimitives.TRIANGLE);
        }
        else if (subscene === "Donut")
        {
            newMesh = SDF2Mesh.dual_shrinkwrap(new SDFTorus(0.0, 0.0, 0.0, 2.0, 1.0));
        }
        else if (subscene === "Shrinkwrap Cube")
        {
            newMesh = SDF2Mesh.shrinkwrap(new SDFBox(0.0, 0.0, 0.0, 1.0, 1.0, 1.0),
                                          this.shrinkwrapSphere);
        }
        else if (subscene === "Monte Carlo Sphere")
        {
            newMesh = SDF2Mesh.monteCarlo(new SDFSphere(0.0, 0.0, 0.0, 1.5), 3.0, 500, 1e-4);
        }
        else if (subscene === "Dual Shrinkwrap Widget")
        {
            newMesh = SDF2Mesh.dual_shrinkwrap(widgetSDF());
        }
        else if (subscene === "Monte Carlo Chess Knight")
        {
            newMesh = SDF2Mesh.monteCarlo(knightChessSmooth(), 5.0, 1500, 1e-4);
        }
        else if (subscene === "Shrinkwrap Chess Knight")
        {
            newMesh = SDF2Mesh.shrinkwrap(knightChessSmooth(), 
                                          this.capsuleHull);
        }
        else if (subscene === "Resurfaced Shrinkwrap Chess Knight")
        {
            let tempMesh = SDF2Mesh.shrinkwrap(knightChessSmooth(), this.capsuleHull);
            let hyper = HyperMesh.fromPointCloud(
                tempMesh.geometry.vertices,
                tempMesh.geometry.normals,
                tempMesh.geometry.uvs
            );
            hyper.surfaceGeneration();
            newMesh = HyperMesh.toMesh(hyper, false);
            // newMesh.deindex();
            // newMesh.computeFlatNormals();
        }
        else if (subscene === "Hybrid Chess Knight")
        {
            newMesh = this.hybridMesher(true);
        }
        else if (subscene === "Castle")
        {
            newMesh = SDF2Mesh.monteCarlo(castle(), 8.0, 4200, DEFAULT);
        }
        else if (subscene === "Compute Flat Shading")
        {
            newMesh = this.previewNode.mesh;
            newMesh.unbuffer();
            newMesh.deindex();
            newMesh.computeFlatNormals();
        }
        else if (subscene === "Normal Test Shader")
        {
            this.previewNode.shader = Shader.create(NormalTestShader);
        }
        else if (subscene === "Normal Lighting Shader")
        {
            this.previewNode.shader = Shader.create(NormalColorShader);
        }
        else if (subscene === "Solid")
        {
            this.previewNode.mesh.wireframe = false;
        }
        else if (subscene === "Wireframe")
        {
            this.previewNode.mesh.wireframe = true;
        }

        if (newMesh)
        {
            //if (!newMesh.isBuffered) {
            newMesh.buffer();
            //}
            this.previewNode.mesh = newMesh;
        }
    }

    update(dt)
    {
        super.update(dt);
    }

    hybridMesher(smooth)
    {
        let sdfSmooth = knightChessSmooth();
        let sdfSharp = knightChess();

        let mesherSharp =
            SDF2Mesh.shrinkwrap(sdfSharp, MeshGenerator.create(function (vertex, uv, theta, y) {
                vertex[0] *= 1.2;
                vertex[2] *= 1.2;
                vertex[1] = 3.5 * y - 0.5;
        }, {name:"ASDF123", method: "CYLINDER", xsteps: 24, zsteps: 24, smoothing: MeshGenerator.SMOOTHING_SMOOTH, uncapped: true}));

        let mesherOrganic = SDF2Mesh.monteCarlo(sdfSharp, 5.0, 250, 1e-3);

        let mesherJoined = MeshTools.concat(mesherSharp, mesherOrganic);

        let hyper = HyperMesh.fromMesh(mesherJoined);
        hyper.resurface();
        let mesh = HyperMesh.toMesh(hyper, smooth);

        if (smooth) {
            mesh.computeSmoothNormals();
        } else {
            mesh.computeFlatNormals();
        }

        mesh.buffer();

        return mesh;
    }
}

// @end
