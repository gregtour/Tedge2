// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build{
// class:SDFMeshScene2
// after:Scene
// include:(VisualMonteCarloSDFPointSolver)
// include:(SDF)
// include:(MobileOverlay)
// include:(InspectCamera)
// }

class SDFMeshScene2 extends Scene
{
    constructor()
    {
        super();

        this.sceneCamera = new InspectCamera();
        this.sceneCamera.zoom = 10.0;
        this.simRoot.add(this.sceneCamera);

        this.visualSolver = new VisualMonteCarloSDFPointSolver();
        //v4setRGBA(this.visualSolver.color, 0.3, 0.8, 0.3, 1.0);
        v4setRGBA(this.visualSolver.color, 1.0, 1.0, 1.0, 1.0);
        this.worldRoot.add(this.visualSolver);

        $Bench.provideSubscenes([
            "Cube",
            "Sphere",
            "Donut",
            "Widget",
            "Knight",
            "Castle"
        ]);

        if ($Input.deviceSupportsTouch()) 
        {
            this.uxRoot.addChild(new MobileOverlay());
        }
    }

    load()
    {
        super.load();
    }

    start()
    {
        this.visualSolver.pointCloud.setVertexArray(
            new Float32Array(MeshPrimitives.TRIANGLE.data.vertices)
        );
        this.visualSolver.pointCloud.setNormalArray(
            new Float32Array(MeshPrimitives.TRIANGLE.data.normals)
        );
        this.visualSolver.pointCloud.buffer();

        super.start();
    }

    subscene(subscene)
    {
        let sdfFunction = null;

        let bounds = DEFAULT;
        let count = DEFAULT;
        let epsilon = DEFAULT;
        let maxStep = 100;

        if (subscene === "Cube")
        {
            sdfFunction = new SDFBox(0.0, 0.0, 0.0, 1.0, 1.0, 1.0);
        }
        else if (subscene === "Sphere")
        {
            sdfFunction = new SDFSphere(0.0, 0.0, 0.0, 1.5);
        }
        else if (subscene === "Donut")
        {
            sdfFunction = new SDFTorus(0.0, 0.0, 0.0, 2.0, 1.0);
        }
        else if (subscene === "Widget")
        {
            sdfFunction = widgetSDF();
        }
        else if (subscene === "Knight")
        {
            sdfFunction = knightChess();
            count = 2000;
            maxStep = 150;
        }
        else if (subscene === "Castle")
        {
            sdfFunction = castle();
            bounds = 20.0;
            count = 5000;
            maxStep = 250;
        }

        if (sdfFunction)
        {
            this.visualSolver.solve(sdfFunction, bounds, count, epsilon, maxStep);
        }
    }
}

// @end
