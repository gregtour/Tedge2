// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:BoundsMaybe
// after:()
// include:()
// }

class BoundsMaybe
{
    constructor()
    {
        this.min = v3new();
        this.max = v3new();
        this.center = v3new();
        this.halfExtent = v3new();
        this.bb = m4new();
        this.aabb = m4new();
    }
    
    updateLocal(mesh)
    {
    }
}

// @end

// @build {
// module:GameCollision
// after:($Logger)
// exports:($Collision)
// }

class GameCollision
{
    constructor()
    {
        // @if[CAREFUL]
        if ($Collision)
        {
            $Logger.error("Oh no, creating duplicate singleton module for GameCollision.");
        }
        // @endif

        $Collision = this;
        $Collision.rigidNodes = null;

        $Collision.reset();
    }

    reset()
    {
        $Collision.rigidNodes = [];
    }

    tick(dt)
    {
        // pass
    }

    addRigidNode(node)
    {
        const mesh = node.mesh;
        // @if [CAREFUL]
        if (!mesh) 
        {
            $Logger.error("Collision: Rigid node has no mesh.");
            return;
        }
        if (mesh.primitive !== $3D.gl.TRIANGLES)
        {
            $Logger.error("Collision: addStaticMesh only supports triangles.");
            return;
        }
        if (stats.bHasIndices)
        {
            $Logger.error("Collision: addStaticMesh supports only unindexed geometry.");
            return;
        }
        // @endif
        const nodeIndex = $Collision.rigidNodes.length;
        $Collision.rigidNodes.push(node);
        const stats = (mesh.stats || mesh.validate());
        const vertices = mesh.geometry.vertices;
        $Collision.addRigidTriangles(nodeIndex, stats.iNumPrimitives, vertices);
    }
    
    addRigidTriangles(nodeId, numTris, vertexBuffer)
    {
        
    }
}

new GameCollision();

// @end
