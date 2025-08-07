// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:HyperMesh
// after:()
// include:()
// include:()
// include:(Octree)
// include:(Mesh,DevMesh)
// include:(SortedTupleList)
// include:($Logger)
// }

class HyperMesh
{
    constructor()
    {
        this.octree_dim = HyperMesh.OCTREE_DIM;
        this.min = v3new();
        this.max = v3new();
        this.size = v3new();
        this.tree = null;
        this.vertexData = [];
        this.triangles = [];
        this.vertexCount = 0;
        this.triangleCount = 0;
        this.sources = 0;
    }

    static seal(hyperMesh)
    {
        let incomplete_edges = hyperMesh.findUnmatchedEdges();
        let edge_loops = HyperMesh.groupEdgeLoops(incomplete_edges);
        hyperMesh.matchAndStitchOpposingEdgeLoops(edge_loops);
        let final_missing_edges = hyperMesh.findUnmatchedEdges();
        return (final_missing_edges.length === 0);
    }

    vertex(pos, normal, uv)
    {
        return {
            pos: pos,
            normal: normal,
            uv: uv,
            tris: [],
            edges: [],
            extraNormals: [],
            source: this.sources,
            hyper: {}
        }
    }

    addTriStich(v1, v2, v3)
    {
        let tri1 = this.triangles.length;
        this.triangles.push([v1, v2, v3]);

        this.updateVertexTriangleEdges(tri1);
    }

    addQuadStitch(v1, v2, v3, v4)
    {
        let tri1 = this.triangles.length;
        this.triangles.push([v2, v1, v3]);
        let tri2 = this.triangles.length;
        this.triangles.push([v4, v3, v1]);

        this.updateVertexTriangleEdges(tri1);
        this.updateVertexTriangleEdges(tri2);
    }

    resurface()
    {
        this.triangles = [];
        this.triangleCount = 0;
        this.surfaceGeneration();
    }

    surfaceGeneration()
    {
        // Geometric constraints:
        // |E| == 2
        // |F:E| == 3
        // |V:F| >= 3
        // |V:N * V:N| >= 0
        // |F:V| > CCW

        /*
        Algorithm:
            0. Add E_0 from two closest orphan points [or goto 6]
            1. Find an Edge with < 2 triangles. [or goto 0.]
            2. Pick a direction D: V1->V2 or V2->V1 that is unsatisfied.
            3. Find the closest non-linear, coplanar vertex V3 with CCW winding.
            4. Add triangle T* and add edges E1, E2, E3.
            5. Goto 1.
            6. Done.
        */

        let unsatisfied_e = new SortedTupleList();
        let satisfied_e = new SortedTupleList();

        let skippedEdges = 0;

        for (let i = 0; i < this.vertexCount; i++) {
            this.vertexData[i].hyper.touched = false;
        }

        let d_ = v3new();
        let e_ = v3new();
        let w_ = v3new();
        let z_ = v3new();
        let n_ = v3new();
        let b_ = v3new();

        let maxIterations = 5000;

        while (maxIterations--)
        {
            // Steps 0. 1. 2.
            let searchEdge = null;
            if (unsatisfied_e.length() > 0) 
            {
                // find incomplete edge [e]
                searchEdge = unsatisfied_e.pop();
            } else {
                let minPairI = null; 
                let minPairJ = null;
                let minPairDist2 = 0.0;
                for (let i = 0; i < this.vertexCount; i++) {
                    // find unused vertex [i]
                    if (this.vertexData[i].hyper.touched) continue;
                    for (let j = i+1; j < this.vertexCount; j++)
                    {
                        // find unused vertex [j]
                        if (this.vertexData[j].hyper.touched) continue;

                        // make sure they are coplanar
                        let coplanality = v3dot(this.vertexData[i].normal, this.vertexData[j].normal);

                        if (coplanality < 0.10) continue;

                        // find the closest [i, j] pair
                        v3eqSub(d_, this.vertexData[i].pos, this.vertexData[j].pos);
                        let d2 = v3len2(d_);
                        if (minPairI === null || d2 < minPairDist2) 
                        {
                            minPairI = i;
                            minPairJ = j;
                            minPairDist2 = d2;
                        }
                    }
                }
                if (minPairI !== null) 
                {
                    searchEdge = [minPairI, minPairJ];
                }
            }

            // nothing left to trivially do ...
            if (searchEdge === null) 
            {
                break;
            }

            // 3. Find the closest non-linear, coplanar vertex V3 with CCW winding.
            let v1i = searchEdge[0];
            let v2i = searchEdge[1];
            let v3i = null;

            // find v3
            let v1pos = this.vertexData[v1i].pos;
            let v1normal = this.vertexData[v1i].normal;
            let v2pos = this.vertexData[v2i].pos;
            let v2normal = this.vertexData[v2i].normal;

            v3eqSub(e_, v2pos, v1pos);
            let edgeLen = v3norm(e_);
            v3eqAdd(n_, v1normal, v2normal);
            v3norm(n_);
            v3eqAdd(b_, v1pos, v2pos);
            v3scale(b_, 0.5);

            //v3eqCross(z_, v1normal, e_);
            //v3norm(z_);
            v3eqCross(z_, n_, e_);
            v3norm(z_);

            let closest = null;
            let closestDist = 0.0;

            const COLINEAR_FACTOR = 0.94;
            const COPLANAR_FACTOR = -0.01;
            const WINDING_FACTOR = 0.33;
            const extent = 1.5 * edgeLen;
            const extentSqr = extent * extent;

            let queryResult = 
                this.tree.queryExtent(b_, v3newXYZ(extent, extent, extent));

            //for (let i = 0; i < this.vertexCount; i++)
            for (let z of queryResult)
            {
                if (z === v1i) continue;
                if (z === v2i) continue;

                let v3pos = this.vertexData[z].pos;
                let v3normal = this.vertexData[z].normal;

                // coplanar test
                //if (v3dot(v3normal, v1normal) < COPLANAR_FACTOR) continue;
                //if (v3dot(v3normal, v2normal) < COPLANAR_FACTOR) continue;
                if (v3dot(v3normal, n_) < COPLANAR_FACTOR) continue;

                //v3eqSub(w_, v3pos, v1pos);
                v3eqSub(w_, v3pos, b_);
                v3norm(w_);

                // colinear test
                if (Math.abs(v3dot(e_, w_)) >= COLINEAR_FACTOR) continue;

                // winding test
                if (v3dot(z_, w_) <= WINDING_FACTOR) continue;

                v3eqSub(d_, v3pos, b_);
                let dist2 = v3len2(d_);

                if (dist2 > extentSqr) continue;

                if (closest === null || dist2 < closestDist) 
                {
                    closest = z;
                    closestDist = dist2;
                }
            }

            if (closest !== null) {
                v3i = closest;
                // 4. Add triangle T* and add edges E1, E2, E3.
                this.addTriStich(v1i, v2i, v3i);
                this._updateSatisfiedUnsatisfiedEdges(
                    unsatisfied_e, satisfied_e, [v1i, v2i, v3i]
                );
            }
            else {
                this.vertexData[v1i].hyper.touched = true;
                this.vertexData[v2i].hyper.touched = true;
                satisfied_e.add([v1i, v2i]);
                //debugger;
                skippedEdges++;
            }
        }

        if (maxIterations === 0) {
            $Logger.info("Compute exhausted or infinite loop...");
        }

        if (skippedEdges > 0) {
            $Logger.info("Couldn't find a vertex for " + skippedEdges + " edge(s).");
        }

        this.triangleCount = this.triangles.length;
        $Logger.info("Surface construction algorithm complete. Constructed " + this.triangleCount + " triangles.");
    }

    _updateSatisfiedUnsatisfiedEdges(unsatisfied_e, satisfied_e, tri)
    {
        let v1i = tri[0];
        let v2i = tri[1];
        let v3i = tri[2];
        satisfied_e.addAll([[v1i, v2i], [v2i, v3i], [v3i, v1i]]);

        // conditional add unsatisfied
        let add_unsatisfied = [[v2i, v1i], [v3i, v2i], [v1i, v3i]];
        for (let to_add of add_unsatisfied) {
            if (!satisfied_e.contains(to_add)) {
                unsatisfied_e.add(to_add);                
            }
        }

        // touch verts
        this.vertexData[v1i].hyper.touched = true;
        this.vertexData[v2i].hyper.touched = true;
        this.vertexData[v3i].hyper.touched = true;
    }

    findUnmatchedEdges()
    {
        let unmatchedEdges = [];

        for (let vi = 0; vi < this.vertexCount; vi++)
        {
            let vertex = this.vertexData[vi];

            for (let nb = 0; nb < vertex.edges.length; nb++)
            {
                let ni = vertex.edges[nb];
                let neighborVertex = this.vertexData[ni];

                if (neighborVertex.edges.indexOf(vi) < 0) 
                {
                    unmatchedEdges.push([vi, ni]);
                }
            }
        }

        $Logger.info("Found " + unmatchedEdges.length + " unmatchedEdges.");

        return unmatchedEdges;
    }

    matchAndStitchOpposingEdgeLoops(edgeLoops)
    {
        edgeLoops = edgeLoops.slice();

        while (edgeLoops.length > 1)
        {
            let curLoop = edgeLoops.shift();
            let curSource = this.vertexData[curLoop[0][0]].source;

            let closestLoop = null;
            let closestLoopMetric = 0.0;

            for (let j = 0; j < edgeLoops.length; j++)
            {
                let checkLoop = edgeLoops[j];
                let checkLoopSource = this.vertexData[checkLoop[0][0]].source;

                if (curSource === checkLoopSource) continue;

                let loopMetric = this.getLoopMetric(curLoop, edgeLoops[j]);
                if (closestLoop === null || loopMetric < closestLoopMetric)
                {
                    closestLoop = j;
                    closestLoopMetric = loopMetric;
                }
            }

            if (closestLoop !== null) {
                this.stitchEdgeLoops(curLoop, edgeLoops[closestLoop]);
            }

            edgeLoops.splice(closestLoop, 1);
        }
    }

    getLoopMetric(loop_a, loop_b)
    {
        let sumMetric = 0.0;

        let d1_ = v3new();
        let d2_ = v3new();

        for (let i = 0; i < loop_a.length; i++)
        {
            let minMetric = null;

            let a0i = loop_a[i][0];
            let a1i = loop_a[i][1];
            let a0p = this.vertexData[a0i].pos;
            let a1p = this.vertexData[a1i].pos;

            for (let j = 0; j < loop_b.length; j++)
            {
                let b0i = loop_b[j][0];
                let b1i = loop_b[j][1];
                let b0p = this.vertexData[b0i].pos;
                let b1p = this.vertexData[b1i].pos;

                v3eqSub(d1_, a0p, b1p);
                v3eqSub(d2_, a1p, b0p);

                let d1 = v3len2(d1_);
                let d2 = v3len2(d2_);

                let localMetric = d1 + d2 + d1 * d2;

                if (minMetric === null || localMetric < minMetric) {
                    minMetric = localMetric;
                }
            }

            sumMetric += minMetric;
        }

        return sumMetric;
    }

    stitchEdgeLoops(loop_a, loop_b)
    {
        let d1_ = v3new();
        let d2_ = v3new();

        let prevIndex = null;
        let startIndex = null;

        for (let i = 0; i < loop_a.length; i++)
        {
            let minMetric = 0.0;
            let minIndex = null;

            let a0i = loop_a[i][0];
            let a1i = loop_a[i][1];
            let a0p = this.vertexData[a0i].pos;
            let a1p = this.vertexData[a1i].pos;

            for (let j = 0; j < loop_b.length; j++)
            {
                let b0i = loop_b[j][0];
                let b1i = loop_b[j][1];
                let b0p = this.vertexData[b0i].pos;
                let b1p = this.vertexData[b1i].pos;

                v3eqSub(d1_, a0p, b1p);
                v3eqSub(d2_, a1p, b0p);

                let d1 = v3len2(d1_);
                let d2 = v3len2(d2_)

                let localMetric = d1 + d2 + d1 * d2;

                if (minIndex === null || localMetric < minMetric) {
                    minIndex = j;
                    minMetric = localMetric;
                }
            }

            let b0i = loop_b[minIndex][0];
            let b1i = loop_b[minIndex][1];

            if (startIndex === null) {
                startIndex = minIndex;
            }

            if (minIndex === prevIndex)
            {
                this.addTriStich(a1i, a0i, b0i);
            }
            else if (prevIndex === null || 
                     prevIndex === (minIndex + 1) % loop_b.length)
            {
                this.addQuadStitch(a0i, a1i, b0i, b1i);
            }
            else
            {
                for (let gap = (prevIndex - 1 + loop_b.length) % loop_b.length; 
                     gap !== minIndex; 
                     gap = (gap - 1 + loop_b.length) % loop_b.length)
                {
                    let g0i = loop_b[gap][0];
                    let g1i = loop_b[gap][1];
                    this.addTriStich(g1i, g0i, a0i);
                }

                this.addQuadStitch(a0i, a1i, b0i, b1i);
            }

            prevIndex = minIndex;
        }

        let z1i = loop_a[loop_a.length - 1][1];
        for (let gap = (prevIndex - 1 + loop_b.length) % loop_b.length; 
             gap !== startIndex; 
             gap = (gap - 1 + loop_b.length) % loop_b.length)
        {
            let g0i = loop_b[gap][0];
            let g1i = loop_b[gap][1];
            this.addTriStich(g1i, g0i, z1i);
        }
    }

    static groupEdgeLoops(edgeList)
    {
        edgeList = edgeList.slice();

        let edgeLoops = [];

        while (edgeList.length > 0)
        {
            let loop = [];

            let start = edgeList.shift();
            let endVertex = start[0];
            let searchVertex = start[1];
            loop.push(start);

            for (let index = 0; edgeList.length > 0 && index < edgeList.length; index++)
            {
                if (searchVertex === endVertex) 
                {
                    break;
                }

                let checkEdge = edgeList[index];

                if (checkEdge[0] === searchVertex) 
                {
                    searchVertex = checkEdge[1];
                    edgeList.splice(index, 1);
                    loop.push(checkEdge);
                    index = -1;
                }
            }

            edgeLoops.push(loop);
        }

        $Logger.info("Found " + edgeLoops.length + " edge loops.");

        return edgeLoops;
    }

    addPointVertexData(vertices, normals, uvs, minResolution)
    {
        this.sources++;
        if (this.tree === null) {
            Octree.findBounds(vertices, this.min, this.max);
            v3eqSub(this.size, this.max, this.min);
            this.tree = new Octree(this.min, this.max, this.octree_dim, this.octree_dim, this.octree_dim);
        }

        let numInVertices = (vertices.length / 3) |0;

        let d_ = v3new();

        for (let vi = 0; vi < numInVertices; vi++)
        {
            const vi3 = (3 * vi) | 0;
            const vi2 = (2 * vi) | 0;

            let pos = v3new();
            let normal = v3new();
            let uv = [0.0, 0.0];

            v3setVA(pos, vertices, vi3);
            v3setVA(normal, normals, vi3);
            uv[0] = uvs[vi2]; uv[1] = uvs[vi2+1];

            let search = this.tree.queryExtent(pos, Octree.EPSILON3);
            let found = false;
            let vdi = -1;

            for (let result of search)
            {
                v3setV(d_, this.vertexData[result].pos);
                v3sub(d_, pos);
                if (v3len2(d_) < minResolution) {
                    found = true;
                    vdi = result;
                }
            }

            if (!found) {
                vdi = this.vertexData.length;
                this.vertexData.push(this.vertex(pos, normal, uv));
                this.tree.put(pos, vdi);
            }
        }

        this.vertexCount = this.vertexData.length;

        $Logger.info("Added " + this.vertexCount + " unique points from point cloud.");
    }

    addTriangleVertexData(vertices, normals, uvs)
    {
        this.sources++;
        if (this.tree === null) {
            Octree.findBounds(vertices, this.min, this.max);
            v3eqSub(this.size, this.max, this.min);
            this.tree = new Octree(this.min, this.max, this.octree_dim, this.octree_dim, this.octree_dim);
        }

        let numInVertices = (vertices.length / 3) |0;
        let numInTriangles = (numInVertices / 3) | 0;

        let d_ = v3new();

        for (let ti = 0; ti < numInTriangles; ti++)
        {
            let tri = [-1, -1, -1];
            for (let tvi = 0; tvi < 3; tvi++) 
            {
                const vi = (3 * ti + tvi) | 0;
                const vi3 = (3 * vi) | 0;
                const vi2 = (2 * vi) | 0;

                let pos = v3new();
                let normal = v3new();
                let uv = [0.0, 0.0];

                v3setVA(pos, vertices, vi3);
                v3setVA(normal, normals, vi3);
                uv[0] = uvs[vi2]; uv[1] = uvs[vi2+1];

                let search = this.tree.queryExtent(pos, Octree.EPSILON3);
                let found = false;
                let vdi = -1;

                for (let result of search)
                {
                    v3setV(d_, this.vertexData[result].pos);
                    v3sub(d_, pos);
                    if (v3len2(d_) < HyperMesh.EPSILON2) {
                        found = true;
                        vdi = result;
                    }
                }

                if (!found) 
                {
                    vdi = this.vertexData.length;
                    this.vertexData.push(this.vertex(pos, normal, uv));
                    this.tree.put(pos, vdi);
                }
                else
                {
                    v3setV(d_, this.vertexData[vdi].normal);
                    v3sub(d_, normal);
                    if (v3len2(d_) > HyperMesh.EPSILON) {
                        this.vertexData[vdi].extraNormals.push(normal);
                    }
                }

                tri[tvi] = vdi;
            }
            let triIndex = this.triangles.length;
            this.triangles.push(tri);
            this.updateVertexTriangleEdges(triIndex)
        }

        this.vertexCount = this.vertexData.length;
        this.triangleCount = this.triangles.length;
    }

    updateVertexTriangleEdges(triIndex)
    {
        let tri = this.triangles[triIndex];
        for (let t = 0; t < 3; t++) {
            let v = tri[t]; let v_1 = tri[(t+1)%3];
            if (this.vertexData[v].tris.indexOf(triIndex) < 0) {
                this.vertexData[v].tris.push(triIndex);
            }
            if (this.vertexData[v].edges.indexOf(v_1) < 0) {
                this.vertexData[v].edges.push(v_1);
            }
        }
    }

    static addMesh(hyperMesh, mesh)
    {
        if (mesh.geometry.indices && mesh.geometry.indices.length > 0) 
        {
            mesh.deindex();
        }

        let vertices = mesh.geometry.vertices;
        let normals = mesh.geometry.normals || new Float32Array(numVertices * 3);
        let uvs = mesh.geometry.uvs || new Float32Array(numVertices * 2);

        hyperMesh.addTriangleVertexData(vertices, normals, uvs);

        return hyperMesh;
    }

    static fromMesh(mesh)
    {
        if (mesh.geometry.indices && mesh.geometry.indices.length > 0) 
        {
            mesh.deindex();
        }

        let numVertices = (mesh.geometry.vertices.length / 3) | 0;
        let vertices = mesh.geometry.vertices;
        let normals = mesh.geometry.normals || new Float32Array(numVertices * 3);
        let uvs = mesh.geometry.uvs || new Float32Array(numVertices * 2);

        let hyperMesh = new HyperMesh();

        hyperMesh.addTriangleVertexData(vertices, normals, uvs);

        $Logger.info("Built hyper mesh from mesh with " + hyperMesh.vertexCount + " vertices and " + hyperMesh.triangleCount + " triangles.");

        return hyperMesh;
    }

    static fromPointCloud(vertices, normals, uvs, minimumResolution)
    {
        let minResolution = minimumResolution || HyperMesh.POINT_CLOUD_EPSILON;

        let numVertices = (vertices.length / 3) | 0;
        let _vertices = vertices;
        let _normals = normals || new Float32Array(numVertices * 3);
        let _uvs = uvs || new Float32Array(numVertices * 2);
        
        let hyperMesh = new HyperMesh();

        hyperMesh.addPointVertexData(_vertices, _normals, _uvs, minResolution);

        return hyperMesh;
    }

    static toMesh(hyperMesh, indexed)
    {
        let result = new DevMesh("HyperMeshResult");

        let _this = hyperMesh;

        if (indexed) {
            $Logger.info("Building indexed mesh from hyper mesh.");

            for (let i = 0; i < _this.vertexData.length; i++) {
                let data = _this.vertexData[i];
                result.geometry.vertices.push(data.pos[0], data.pos[1], data.pos[2]);
                result.geometry.normals.push(data.normal[0], data.normal[1], data.normal[2]);
                result.geometry.uvs.push(data.uv[0], data.uv[1]);
            }
            for (let j = 0; j < _this.triangles.length; j++) {
                let tri = _this.triangles[j];
                result.geometry.indices.push(tri[0], tri[1], tri[2]);
            }
        } 
        else 
        {
            $Logger.info("Building un-indexed mesh from hyper mesh.");

            for (let j = 0; j < _this.triangles.length; j++)
            {
                let tri = _this.triangles[j];
                for (let i = 0; i < 3; i++)
                {
                    let data = _this.vertexData[tri[i]];
                    result.geometry.vertices.push(data.pos[0], data.pos[1], data.pos[2]);
                    result.geometry.normals.push(data.normal[0], data.normal[1], data.normal[2]);
                    result.geometry.uvs.push(data.uv[0], data.uv[1]);
                }
            }
        }

        return result;
    }
}
HyperMesh.OCTREE_DIM = 4;
HyperMesh.POINT_CLOUD_EPSILON = 1e-3;
HyperMesh.EPSILON  = 1e-3;
HyperMesh.EPSILON2 = 1e-6;
HyperMesh.MAX_VERTEX = 32767;

// @end
