// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:EdgeSet
// include:($Logger)
// }

class EdgeSet 
{
    constructor(numVertices, unordered)
    {
        if (numVertices > EdgeSet.MAX_VERTEX) {
            $Logger.error("Too many vertices for EdgeSet!!")
            return;
        }

        this.numVertices = numVertices;
        this.store = [];
        this.unordered = unordered || false;
    }

    get(v1, v2) 
    {
        if (this.unordered && v1 > v2) 
        {
            let swap = v1;
            v1 = v2;
            v2 = swap;
        }
        const index = v1 * this.numVertices + v2;
        return this.store[index];
    }

    put(data, v1, v2) 
    {
        if (this.unordered && v1 > v2) 
        {
            let swap = v1;
            v1 = v2;
            v2 = swap;
        }
        const index = v1 * this.numVertices + v2;
        this.store[index] = data;
    }
}
EdgeSet.MAX_VERTEX = 32767;

// @end

// @build {
// class:ExperimentalMeshTools
// after:()
// include:()
// include:()
// include:(HyperMesh)
// include:(Octree)
// include:(SDF)
// }

class ExperimentalMeshTools
{
    static concat(/* mesh_a, mesh_b, ... */)
    {
        let union = new DevMesh("MeshToolsConcatUnion");
        union.geometry.vertices = [];
        union.geometry.normals = [];
        union.geometry.uvs = [];
        for (let mesh of arguments) {
            union.geometry.vertices = union.geometry.vertices.concat(mesh.geometry.vertices)
            union.geometry.normals = union.geometry.normals.concat(mesh.geometry.normals)
            union.geometry.uvs = union.geometry.uvs.concat(mesh.geometry.uvs)
        }
        return union;
    }

    static concatIndexed(/* mesh_a, mesh_b, ... */)
    {
        let union = new DevMesh("MeshToolsConcatUnion");
        union.geometry.vertices = [];
        union.geometry.normals = [];
        union.geometry.uvs = [];
        union.geometry.indices = [];
        let vertexOffset = 0;
        for (let mesh of arguments) {
            union.geometry.vertices = union.geometry.vertices.concat(mesh.geometry.vertices)
            union.geometry.normals = union.geometry.normals.concat(mesh.geometry.normals)
            union.geometry.uvs = union.geometry.uvs.concat(mesh.geometry.uvs)

            for (let i = 0; i < mesh.geometry.indices.length; i++) {
                union.geometry.indices.push(mesh.geometry.indices[i] + vertexOffset)
            }

            vertexOffset = (union.geometry.vertices.length / 3) | 0;
        }
        return union;
    }

    static stitch(mesh_a, mesh_b, indexed)
    {
        let hypermesh = HyperMesh.fromMesh(mesh_a);
        HyperMesh.addMesh(hypermesh, mesh_b);

        let success = HyperMesh.seal(hypermesh);

        if (success) {
            $Logger.info("Successfully sealed mesh!");
        } else {
            $Logger.info("Could not fully seal meshes.");
        }

        let remesh = HyperMesh.toMesh(hypermesh, indexed);

        return remesh;
    }

    static stitch_old1(mesh_a, mesh_b)
    {
        // let union = MeshTools.concat(mesh_a, mesh_b);

        let hypermesh_a = HyperMesh.fromMesh(mesh_a);
        let hypermesh_b = HyperMesh.fromMesh(mesh_b);

        let incomplete_edges_a = hypermesh_a.findUnmatchedEdges();
        let incomplete_edges_b = hypermesh_b.findUnmatchedEdges();

        let loops_a = HyperMesh.groupEdgeLoops(incomplete_edges_a);
        let loops_b = HyperMesh.groupEdgeLoops(incomplete_edges_b);

        let remesh_a = HyperMesh.toMesh(hypermesh_a, true);
        let remesh_b = HyperMesh.toMesh(hypermesh_b, true);
        ////let remesh_c = HyperMesh.toMesh(hypermesh_c);
        let union = MeshTools.concatIndexed(remesh_a, remesh_b /*, remesh_c*/);

        return union;
    }
/*
    static _findBareEdges(mesh)
    {
        let edgeStore = new MeshEdgeStore(mesh);

        let numVerts = (mesh.geometry.vertices.length / 3) | 0;
        for (let vi = 0; vi < numVerts; vi += 3)
        {
            edgeStore.addEdge(vi, vi+1);
            edgeStore.addEdge(vi+1, vi+2);
            edgeStore.addEdge(vi+2, vi);
        }

        return edgeStore;
    }

    static _marryEdges(edges_a, edges_b)
    {
        let result = new DevMesh("EdgeMatching");

        edges_a.marryEdgeLoops(edges_b, result);

        return result;
    }
*/
}

// @end
