// Team Duck Game Engine v2.0
// Copyright (C) 2025


// @build {
// class:SDF2Mesh
// after:()
// include:()
// include:()
// include:(Octree)
// include:(SDF)
// include:(ExperimentalMeshTools)
// include:(HyperMesh)
// }

class SDF2Mesh
{
    static gridSurfacePointCloud(sdf)
    {
        const startingExtent = 1000.0;
        const axisVectors = new Float32Array([
            1.0, 0.0, 0.0,
            0.0, 1.0, 0.0,
            0.0, 0.0, 1.0
            -1.0, 0.0, 0.0,
            0.0, -1.0, 0.0,
            0.0, 0.0, -1.0
        ]);
        let axisExtents = new Float32Array([
            startingExtent,
            startingExtent,
            startingExtent,
            startingExtent,
            startingExtent,
            startingExtent
        ]);

        // find an initial bound
        let p = v3new();
        for (let ax = 0; ax < 6; ax++)
        {
            let searchPass = 0;
            while (searchPass < 20) 
            {
                v3setVA(p, axisVectors, ax * 3);
                v3scale(p, axisExtents[ax]);

                let testDist = sdf(p);
                if (testDist > 0.55 * axisExtents[ax]) {
                    axisExtents[ax] *= 0.5;
                }
                else {
                    break;
                }
            }
        }


    }


    static _hyperMeshPointCloud(sdf, BOUND, NUM_VERTICES, SURFACE_THICKNESS)
    {
        SURFACE_THICKNESS = SURFACE_THICKNESS || 2e-6;
        BOUND = BOUND || 8.0;
        NUM_VERTICES = NUM_VERTICES || 3000;

        const min_bound = v3newXYZ(-BOUND, -BOUND, -BOUND);
        const max_bound = v3newXYZ(BOUND, BOUND, BOUND);
        const span = v3new();
        v3eqSub(span, max_bound, min_bound);

        const HALF_SURFACE_THICKNESS = 0.50 * SURFACE_THICKNESS;
        const TWICE_SURFACE_THICKNESS = 2.00 * SURFACE_THICKNESS;

        const rootThickness = Math.sqrt(SURFACE_THICKNESS);

        // initial random points
        const points4 = [];
        const _p3 = v3new();
        for (let i = 0; i < NUM_VERTICES; i++)
        {
            v3setXYZ(_p3, Math.random() * span[0], Math.random() * span[1], Math.random() * span[2]);
            v3add(_p3, min_bound);
            let curdist = sdf.apply(_p3);
            points4.push(v4newXYZW(_p3[0], _p3[1], _p3[2], curdist));
        }

        const _r3 = v3new();
        const noise = v3new();

        // annealing step - move toward surface
        const NUM_TRIALS = 20;
        let trials = NUM_TRIALS; // num_trials
        while (trials--)
        {
            for (let i = 0; i < NUM_VERTICES; i++)
            {
                const p4 = points4[i];

                let prevdist = p4[3];

                let multipasses = 20;
                while (multipasses--)
                {
                    v3setXYZ(_p3, p4[0], p4[1], p4[2]);
                    //v3setXYZ(noise, Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5);
                    //v3addScaled(_p3, noise, rootThickness * (trials/NUM_TRIALS));
                    v3setXYZ(_r3, Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5);
                    v3norm(_r3);                

                    let passes = 8;
                    while (passes--)
                    {
                        v3addScaled(_p3, _r3, prevdist - SURFACE_THICKNESS);

                        let newdist = sdf.apply(_p3);

                        if (Math.abs(newdist - SURFACE_THICKNESS) < Math.abs(prevdist - SURFACE_THICKNESS)) 
                        {
                            v4setXYZW(p4, _p3[0], _p3[1], _p3[2], newdist);
                            prevdist = newdist;
                        }
                        else
                        {
                            break;
                        }
                    }
                }
            }
        }

        // rejection step
        const vertices = [];
        const normals = [];
        for (let i = 0; i < NUM_VERTICES; i++)
        {
            const p4 = points4[i];
            const dist = p4[3];

            // surface boundary check
            //if (dist > HALF_SURFACE_THICKNESS && dist < TWICE_SURFACE_THICKNESS) 
            if (Math.abs(dist) < TWICE_SURFACE_THICKNESS)
            {
                vertices.push(p4[0], p4[1], p4[2]);
                let sdfNormal = SDF.normal(sdf, [p4[0], p4[1], p4[2]], HALF_SURFACE_THICKNESS);
                normals.push(sdfNormal[0], sdfNormal[1], sdfNormal[2]);

                // TODO: uv calculation
                // uv = [0.0, 0.0];
                // uvs.push();
            }
        }
        const numValid = (vertices.length / 3) | 0;

        $Logger.info("Found " + numValid + " surface vertices.");

        return HyperMesh.fromPointCloud(vertices, normals);
    }

    static monteCarlo(sdf, bound, numVertices, surfaceThickness)
    {
        let hyperMesh = SDF2Mesh._hyperMeshPointCloud(sdf, bound, numVertices, surfaceThickness);

        hyperMesh.surfaceGeneration();

        let result = HyperMesh.toMesh(hyperMesh, false);

        // validation:
        let validationHyper = HyperMesh.fromMesh(result);
        let unmatchedEdges = validationHyper.findUnmatchedEdges();
        let edgeLoops = HyperMesh.groupEdgeLoops(unmatchedEdges);

        $Logger.info("MonteCarlo surface construction has " + unmatchedEdges.length + " unmatched edge(s) in " + edgeLoops.length + " loop(s).")

        return result;
    }

    static shrinkwrap(sdf, sourceMesh)
    {
        sourceMesh.deindex();

        let sourceVertices = sourceMesh.geometry.vertices;
        let sourceNormals = sourceMesh.geometry.normals;
        let sourceUVs = sourceMesh.geometry.uvs;
        let vertices = new Float32Array(sourceVertices);
        let normals = new Float32Array(sourceNormals);
        let uvs = new Float32Array(sourceUVs);

        const numPasses = 100;

        let p = v3new();
        let n = v3new();

        let validPoints = 0;
        let invalidPoints = 0;

        const PRUNE = true;

        for (let i3 = 0; i3 < sourceVertices.length; i3 += 3)
        {
            v3setVA(p, vertices, i3);
            v3setVA(n, normals, i3);
            v3scale(n, -1.0);
            /////let initnormal = SDF.normal(sdf, p);
            /////v3setV(n, initnormal);

            let result = SDF.raymarch(sdf, p, n, numPasses, 1000.0, 0.0001);
            if (result) {
                va3setV(vertices, i3, result);
                let renormal = SDF.normal(sdf, result);
                va3setV(normals, i3, renormal);
                validPoints++;
            }
            else
            {
                if (PRUNE) {
                    vertices[i3] = NaN;
                    vertices[i3+1] = NaN;
                    vertices[i3+2] = NaN;
                }
                invalidPoints++;
            }
        }

        $Logger.info("Shrinkwrapped with " + validPoints + " valid point(s) and " + invalidPoints + " invalid point(s).");

        if (PRUNE)
        {
            let prunedVertices = [];
            let prunedNormals = [];
            let prunedUVs = [];

            for (let i = 0; i < vertices.length; i += 9)
            {
                let keep = true;
                for (let j = 0; j < 9; j++) {
                    if (isNaN(vertices[i+j])) {
                        keep = false;
                        break;
                    }
                }
                if (keep)
                {
                    for (let j = 0; j < 9; j++) {
                        prunedVertices.push(vertices[i+j]);
                        prunedNormals.push(normals[i+j]);
                        if (j < 6) {
                            prunedUVs.push(uvs[((2*i/3)|0)+j]);
                        }
                    }
                }
            }

            vertices = prunedVertices;
            normals = prunedNormals;
            uvs = prunedUVs;
        }



        let resultMesh = new DevMesh();
        resultMesh.geometry.vertices = vertices;
        resultMesh.geometry.normals = normals;
        resultMesh.geometry.uvs = uvs;
        //resultMesh.buffer();
        return resultMesh;
    }

    static dual_shrinkwrap(sdf, exterior, interior, indexed)
    {
        const SPHERE_DIVISIONS = 3;
        const INTERIOR_SIZE = 0.05;
        const EXTERIOR_SIZE = 8.0;

        const interior_mapper = interior || MeshGenerator.create(function (vertex, uv, x, z) {
            vertex[0] *= INTERIOR_SIZE;
            vertex[1] *= INTERIOR_SIZE;
            vertex[2] *= INTERIOR_SIZE;
        }, {
            name: "SDFShrinkWrapInteriorSphere",
            method: "SPHERE",
            subdivisions: SPHERE_DIVISIONS,
            smoothing: MeshGenerator.SMOOTHING_SMOOTH
        });

        const exterior_mapper = exterior || MeshGenerator.create(function (vertex, uv, x, z) {
            vertex[0] *= EXTERIOR_SIZE;
            vertex[1] *= EXTERIOR_SIZE;
            vertex[2] *= EXTERIOR_SIZE;
        }, {
            name: "SDFShrinkWrapExteriorSphere",
            method: "SPHERE",
            subdivisions: SPHERE_DIVISIONS,
            smoothing: MeshGenerator.SMOOTHING_SMOOTH
        });

        let inside = SDF2Mesh.shrinkwrap(sdf, interior_mapper);
        let outside = SDF2Mesh.shrinkwrap(sdf, exterior_mapper);

        //let result_mesh = ExperimentalMeshTools.stitch(outside, inside);
        let result_mesh = ExperimentalMeshTools.stitch(outside, inside, indexed || false);
        //let result_mesh = ExperimentalMeshTools.concat(outside, inside);

        return result_mesh;
    }
}

SDF2Mesh.DEFAULT_MIN_VERTEX = 100;
//SDF2Mesh.DEFAULT_MAX_VERTEX = 12000;
SDF2Mesh.DEFAULT_MAX_VERTEX = 6000;
SDF2Mesh.DEFAULT_MIN_DETAIL = 0.77;
SDF2Mesh.DEFAULT_MAX_DETAIL = 0.005;

// @end
