// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:MeshBuilder
// after:()
// include:($Logger,Mesh)
// }

class MeshBuilder
{
    constructor(mode)
    {
        this.mode = mode || MeshBuilder.MODE_UNINDEXED;
    }

    addSurface(vertices, doubleSided)
    {

    }

    build()
    {

    }
}
MeshBuilder.MODE_UNINDEXED = 1;
MeshBuilder.MODE_INDEXED = 2;

// @end
