// Team Duck Game Engine v2.0
// Copyright (C) 2025


// @build {
// class:CyberCamera
// after:(SceneCamera)
// include:(v3newXYZ,v3setXYZ)
// include:(quatNew)
// include:(v3setV)
// include:(v3addScaled)
// include:(v3eqSub,v3eqAdd,v3sub,v3eqScaled)
// include:(v3eqTransformM3)
// include:(quatSetI,quatSetQ)
// include:(quatRotateDegX)
// include:(quatEqMultiply)
// include:(quatEqSlerp)
// include:(m3setRotQ)
// include:(m4setView)
// }

class CyberCamera extends SceneCamera 
{
    constructor(name) 
    {
        super(name);

        this.targetA = null;
        this.targetB = null;
        this.distance = 12.0;
        this.pitch = -20.0;
        this.trackingPos = v3newXYZ(0.0, 0.0, 0.0);
        this.trackingHeading = quatNew();

        this.velSpring = 2.0;
        this.rotSpring = 1.8;
    }

    setTarget(nodeA, nodeB, dist, pitch, reset)
    {
        this.targetA = nodeA;
        this.targetB = nodeB;
        if (!isNaN(dist)) {
            this.distance = dist;
        }
        if (!isNaN(pitch)) {
            this.pitch = pitch;
        }
        if (reset)
        {
            this.computeTracking();
            v3setV(this.pos, this.trackingPos);
            quatSetQ(this.rot, this.trackingHeading);
        }
    }

    computeTracking()
    {
        if (this.targetA && this.targetB) 
        {
            //quatSetQ(this.trackingHeading, this.target.rot);
            quatEqMultiply(this.trackingHeading, this.targetA.rot, this.targetB.rot);

            quatSetI($3D.temp.quat);
            quatRotateDegX($3D.temp.quat, this.pitch);
            quatEqMultiply(this.trackingHeading, this.trackingHeading, $3D.temp.quat);

            m3setRotQ($3D.temp.mat3, this.trackingHeading);
            v3setXYZ($3D.temp.vec3, 0.0, 0.0, this.distance * this.targetA.zoom);
            v3eqTransformM3($3D.temp.vec3, $3D.temp.vec3, $3D.temp.mat3)
            v3eqAdd(this.trackingPos, this.targetA.pos, $3D.temp.vec3);
            v3sub(this.trackingPos, this.targetA.origin);

            //quatInvert(this.trackingHeading);
        }
    }

    update(dt)
    {
        this.computeTracking();

        v3eqSub($3D.temp.vec3, this.trackingPos, this.pos);
        v3eqScaled(this.vel, $3D.temp.vec3, this.velSpring);
        v3addScaled(this.pos, this.vel, dt);

        quatEqSlerp(this.rot, this.rot, this.trackingHeading, dt * this.rotSpring);

        m4setView(this.mat4, this.pos, this.rot);

        this.updateChildren(dt);
    }
}

// @end
