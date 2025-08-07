// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:MeshTools
// }

class MeshTools
{
    static concat(/* mesh_a, mesh_b, ... */)
    {
        let union = new DevMesh("MeshToolsConcatUnion");
        union.geometry.vertices = [];
        union.geometry.normals = [];
        union.geometry.uvs = [];
        for (let mesh of arguments) {
            if (mesh.geometry.indices && mesh.geometry.indices.length > 0) 
            {
                for (let ii = 0; ii < mesh.geometry.indices.length; ii++)
                {
                    const vi = mesh.geometry.indices[ii];
                    const vi3 = (3 * vi) | 0;
                    union.geometry.vertices.push(
                        mesh.geometry.vertices[vi3],
                        mesh.geometry.vertices[vi3+1],
                        mesh.geometry.vertices[vi3+2]);

                    if (union.geometry.normals.length > 0) 
                    {
                        union.geometry.normals.push(
                            mesh.geometry.normals[vi3],
                            mesh.geometry.normals[vi3+1],
                            mesh.geometry.normals[vi3+2]);
                    }
                    if (union.geometry.uvs.length > 0) 
                    {
                        const vi2 = (2 * vi) | 0;
                        union.geometry.uvs.push(
                            mesh.geometry.uvs[vi2],
                            mesh.geometry.uvs[vi2+1]);
                    }
                }
            }
            else
            {
                union.geometry.vertices = union.geometry.vertices.concat(mesh.geometry.vertices)
                union.geometry.normals = union.geometry.normals.concat(mesh.geometry.normals)
                union.geometry.uvs = union.geometry.uvs.concat(mesh.geometry.uvs)
            }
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

}

// @end
