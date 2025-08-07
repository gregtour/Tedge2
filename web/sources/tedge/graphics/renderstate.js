// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:GameRenderState
// }

// @define:FLAG_DEPTH_TEST    [0x01]
// @define:FLAG_DEPTH_WRITE   [0x02]
// @define:FLAG_CULL_BACKFACE [0x04]
// @define:FLAG_BLEND         [0x08]
// @define:FLAG_MASK          [0xFF]

// @alias:GameRenderState [GRS]
class GameRenderState
{
    constructor()
    {
        this.bFlags = 0;
    }

    equals(other)
    {
        if (other === null) { return false; }
        if (this === other) { return true; }
        if (this.bFlags !== other.bFlags) { return false; }


        return true;
    }

    enableFlag(flag)
    {
        this.bFlags = this.bFlags | flag;
    }

    disableFlag(flag)
    {
        this.bFlags = this.bFlags & (FLAG_MASK ^ flag);
    }
}

// @alias:DEPTH_TEST [DT]
GameRenderState.DEPTH_TEST = FLAG_DEPTH_TEST;
// @alias:DEPTH_WRITE [DW]
GameRenderState.DEPTH_WRITE = FLAG_DEPTH_WRITE;
// @alias:CULL_BACKFACE [CBF]
GameRenderState.CULL_BACKFACE = FLAG_CULL_BACKFACE;
// @alias:BLEND [B]
GameRenderState.BLEND = FLAG_BLEND;

// @end
