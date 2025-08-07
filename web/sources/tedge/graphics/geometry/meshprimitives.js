// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:MeshPrimitives
// after:()
// include:($Cache,Mesh)
// }

class MeshPrimitives
{
    static create(primitive)
    {
        let mesh = $Cache.fetch("primitive", primitive.name);
        if (mesh)
        {
            return mesh;
        }

        mesh = MeshPrimitives._buffer(primitive);
        return $Cache.place("primitive", mesh.name, mesh);
    }

    // @private
    static _buffer(primitive)
    {
        let name = primitive.name;
        let data = primitive.data;

        let mesh = new Mesh(name, DEFAULT);

        mesh.geometry.vertices = data.vertices;
        if (data.uvs)
        {
            mesh.geometry.uvs = data.uvs;
        }
        if (data.normals)
        {
            mesh.geometry.normals = data.normals;
        }
        if (data.indices)
        {
            mesh.geometry.indices = data.indices;
        }

        mesh.buffer();

        return mesh;
    }
}

MeshPrimitives.TRIANGLE =
{
    name: "Triangle",
    data:
    {
        vertices:
        [
             0.0,   -1.0,    0.0,
             0.866,  0.50,   0.0,
            -0.866,  0.50,   0.0
        ],
        uvs:
        [
            0.5,    0.0,
            0.933, 0.75,
            0.067, 0.75
        ],
        normals:
        [
            0.0, 0.0, 1.0,
            0.0, 0.0, 1.0,
            0.0, 0.0, 1.0
        ]
    }
};

MeshPrimitives.QUAD = 
{
    name: "Quad",
    data: 
    {
        vertices: 
        [
            -1.0, -1.0, 0.0,
             1.0, -1.0, 0.0,
             1.0,  1.0, 0.0,
            -1.0,  1.0, 0.0
        ],
        uvs:
        [
            0.0, 0.0,
            1.0, 0.0,
            1.0, 1.0,
            0.0, 1.0
        ],
        normals:
        [
            0.0, 0.0, 1.0,
            0.0, 0.0, 1.0,
            0.0, 0.0, 1.0,
            0.0, 0.0, 1.0
        ],
        indices: [0, 1, 2, 0, 2, 3]
    }
};

MeshPrimitives.TETRAHEDRON =
{
    name: "Tetrahedron",
    data:
    {
        vertices:
        [
             0.0,   -0.500, -0.866,
             0.750, -0.500,  0.433,
            -0.750, -0.500,  0.433,
             0.0,    0.866,    0.0
        ],
        indices: 
        [
            0, 1, 2,
            0, 1, 3,
            2, 0, 3,
            1, 2, 3
        ]
    }
};

// source: https://opengl.org.ru/docs/pg/0208.html
const ICO_X = 0.52573111;
const ICO_Z = 0.85065084;
MeshPrimitives.ICOSAHEDRON = 
{
    name: "Icosahedron",
    data:
    {
        vertices:
        [
            -ICO_X, 0.0, ICO_Z,   ICO_X, 0.0, ICO_Z,   -ICO_X, 0.0, -ICO_Z,   ICO_X, 0.0, -ICO_Z,
            0.0, ICO_Z, ICO_X,   0.0, ICO_Z, -ICO_X,   0.0, -ICO_Z, ICO_X,   0.0, -ICO_Z, -ICO_X,
            ICO_Z, ICO_X, 0.0,   -ICO_Z, ICO_X, 0.0,   ICO_Z, -ICO_X, 0.0,   -ICO_Z, -ICO_X, 0.0
        ],
        indices:
        [
            4, 0, 1,  9, 0, 4,  5, 9, 4,  5, 4, 8,  8, 4, 1,
            10,8, 1,  3, 8,10,  3, 5, 8,  2, 5, 3,  7, 2, 3,
            10,7, 3,  6, 7,10,  11,7, 6,  0,11, 6,  1, 0, 6,
            1, 6,10,  0, 9,11,  11,9, 2,  2, 9, 5,  2, 7,11
        ]
    }
};

MeshPrimitives.CUBE = 
{
    name: "Cube",
    data:
    {
        vertices: 
        [
            1.0, -1.0, 1.0, 1.0, -1.0, -1.0, 1.0, 1.0, -1.0, 1.0, 1.0, 1.0, 
            -1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, -1.0, -1.0, 1.0, -1.0, 
            -1.0, -1.0, 1.0, 1.0, -1.0, 1.0, 1.0, 1.0, 1.0, -1.0, 1.0, 1.0, 
            -1.0, -1.0, -1.0, -1.0, -1.0, 1.0, -1.0, 1.0, 1.0, -1.0, 1.0, -1.0, 
            1.0, -1.0, 1.0, -1.0, -1.0, 1.0, -1.0, -1.0, -1.0, 1.0, -1.0, -1.0, 
            1.0, -1.0, -1.0, -1.0, -1.0, -1.0, -1.0, 1.0, -1.0, 1.0, 1.0, -1.0
        ],
        uvs: 
        [
            0.0, 0.0, 1.0, 0.0, 1.0, 1.0, 0.0, 1.0, 
            0.0, 0.0, 1.0, 0.0, 1.0, 1.0, 0.0, 1.0, 
            0.0, 0.0, 1.0, 0.0, 1.0, 1.0, 0.0, 1.0, 
            0.0, 0.0, 1.0, 0.0, 1.0, 1.0, 0.0, 1.0, 
            0.0, 0.0, 1.0, 0.0, 1.0, 1.0, 0.0, 1.0, 
            0.0, 0.0, 1.0, 0.0, 1.0, 1.0, 0.0, 1.0
        ],
        normals: 
        [
            1.0, 0.0, 0.0, 1.0, 0.0, 0.0, 1.0, 0.0, 0.0, 1.0, 0.0, 0.0,
            0.0, 1.0, 0.0, 0.0, 1.0, 0.0, 0.0, 1.0, 0.0, 0.0, 1.0, 0.0,
            0.0, 0.0, 1.0, 0.0, 0.0, 1.0, 0.0, 0.0, 1.0, 0.0, 0.0, 1.0,
            -1.0, 0.0, 0.0, -1.0, 0.0, 0.0, -1.0, 0.0, 0.0, -1.0, 0.0, 0.0,
            0.0, -1.0, 0.0, 0.0, -1.0, 0.0, 0.0, -1.0, 0.0, 0.0, -1.0, 0.0,
            0.0, 0.0, -1.0, 0.0, 0.0, -1.0, 0.0, 0.0, -1.0, 0.0, 0.0, -1.0
        ],
        indices: 
        [
            0, 1, 2, 0, 2, 3, 
            4, 5, 6, 4, 6, 7, 
            8, 9, 10, 8, 10, 11,
            12, 13, 14, 12, 14, 15,
            16, 17, 18, 16, 18, 19,
            20, 21, 22, 20, 22, 23
        ]
    }
};

// @end
