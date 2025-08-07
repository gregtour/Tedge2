// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:SceneCamera
// after:(SceneNode)
// include:(quatSetI)
// include:(quatSetDegXYZ)
// include:(m4setView)
// }

class SceneCamera extends SceneNode 
{
    constructor(name) 
    {
        super(name);

        quatSetI(this.rot);

        this.roll = 0.0
        this.pitch = 0.0;
        this.yaw = 0.0;
    }

    rotationUpdate()
    {
        quatSetI(this.rot);
        // roll, pitch, yaw

        quatSetDegXYZ(this.rot, -this.pitch, -this.yaw, -this.roll);

    }

    cameraMatrixUpdate()
    {
        //m4setView(this.mat4, this.pos, this.rot);
        m4setView(this.mat4, this.pos, this.rot);
    }

    update(dt)
    {
        this.rotationUpdate();
        this.cameraMatrixUpdate();

        this.updateChildren(dt);
    }
}

// @end


// @build {
// class:OrbitCamera
// after:(SceneCamera)
// include:(v3newXYZ,v3setXYZ)
// include:(v3eqAddScaled)
// }

class OrbitCamera extends SceneCamera 
{
    constructor(name) 
    {
        super(name);
        
        this.rotateSpeed = 12.0;
        this.orbitPoint = v3newXYZ(0.0, 1.0, 0.0);
        this.distance = 20.0;
        this.pitch = 20.0;
    }

    update(dt)
    {
        this.yaw += this.rotateSpeed * dt;

        // this.roll += dt;

        v3setXYZ($3D.temp.vec3, 
            Math.sin(-this.yaw * $3D.TO_RAD) * Math.cos(this.pitch * $3D.TO_RAD), 
            Math.sin(this.pitch * $3D.TO_RAD), 
            Math.cos(-this.yaw * $3D.TO_RAD) * Math.cos(this.pitch * $3D.TO_RAD));

        v3eqAddScaled(this.pos, this.orbitPoint, $3D.temp.vec3, this.distance);

        super.update(dt);
    }
}

// @end


// @build {
// class:InspectCamera
// after:(SceneCamera)
// include:(quatSetDegZYX)
// include:(m4setRotQ,v3setXYZ,m4setPos)
// include:(m4setM4,m4eqMultiply)
// }

class InspectCamera extends SceneCamera 
{
    constructor(name) 
    {
        super(name);

        this.zoomSpeed = 15.0;
        this.lookSpeed = 0.5;

        this.zoom = 50.0;
        this.minZoom = 1.0;
        this.maxZoom = 300.0

        this.pitch = 30.0;
        this.yaw = 0.0;
    }

    update(dt)
    {
        // mouse look when pointer locked or button down
        if ($Input.pointerLockEnabled ||
            $Input.mouseHeld($Input.CONSTANTS.M_LEFT) ||
            $Input.mouseHeld($Input.CONSTANTS.M_RIGHT)) 
        {
            let movement = $Input.mouseMovement();
            if (movement[0] !== 0.0 || movement[1] !== 0.0)
            {
                this.yaw += movement[0] * this.lookSpeed;
                this.pitch += movement[1] * this.lookSpeed;

                if (this.pitch < -90.0) {
                    this.pitch = -90.0;
                }
                if (this.pitch > 90.0) {
                    this.pitch = 90.0;
                }
            }
        }

        // @define:DEADZONE [0.33]
        // @define:DEADZONE2 [0.11]
        let touchJoy = $Input.touchRegionPosition($Input.CONSTANTS.V_JOYSTICK);
        let joyDist2 = touchJoy[0] * touchJoy[0] + touchJoy[1]*touchJoy[1];
        if (joyDist2 > DEADZONE2)
        {
            this.yaw += -touchJoy[0];
            this.pitch += touchJoy[1];
        }

        // update rotation
        quatSetDegZYX(this.rot, this.pitch, this.yaw, 0.0);

        let vx = 0.0, vy = 0.0, vz = 0.0;
        // movement on arrow keys or WASD
        if ($Input.keysHeld([$Input.CONSTANTS.K_Q]) || 
            $Input.touchRegionHeld($Input.CONSTANTS.V_BUTTON1))
        {
            //vz -= 1.0;
            this.zoom -= this.zoomSpeed * dt;
            if (this.zoom < this.minZoom) 
            {
                this.zoom = this.minZoom;
            }
        }
        if ($Input.keysHeld([$Input.CONSTANTS.K_E]) ||
            $Input.touchRegionHeld($Input.CONSTANTS.V_BUTTON2))
        {
            //vz += 0.8;
            this.zoom += this.zoomSpeed * dt;
            if (this.zoom > this.maxZoom)
            {
                this.zoom = this.maxZoom;
            }
        }

        // rotation
        m4setRotQ(this.mat4, this.rot);

        v3setXYZ($3D.temp.vec3, 0.0, 0.0, -this.zoom);
        m4setPos($3D.temp.mat4, $3D.temp.vec3);
        
        m4setM4($3D.temp.mat4b, this.mat4);
        m4eqMultiply(this.mat4, $3D.temp.mat4, $3D.temp.mat4b);

        this.updateChildren(dt);
    }
}

// @end

// @build {
// class:GymbalCamera
// after:(SceneNode)
// include:(v3setXYZ)
// include:(v3eqScaled)
// include:(quatSetI)
// include:(quatRotateDegX,quatRotateDegY)
// include:(m4setRotQ,m4setPos,m4setM4,m4eqMultiply)
// }

class GymbalCamera extends SceneNode 
{
    constructor(name) 
    {
        super(name);

        this.movementSpeed = 8.0;
        this.lookSpeed = 0.6;

        this.pitch = 0.0;
        this.yaw = 0.0;
    }

    update(dt)
    {
        // mouse look when pointer locked or button down
        if ($Input.pointerLockEnabled ||
            $Input.mouseHeld($Input.CONSTANTS.M_LEFT) ||
            $Input.mouseHeld($Input.CONSTANTS.M_RIGHT)) 
        {
            let movement = $Input.mouseMovement();
            if (movement[0] !== 0.0 || movement[1] !== 0.0)
            {
                this.yaw += movement[0] * this.lookSpeed;
                this.pitch += movement[1] * this.lookSpeed;

                if (this.pitch < -90.0) {
                    this.pitch = -90.0;
                }
                if (this.pitch > 90.0) {
                    this.pitch = 90.0;
                }

                quatSetI(this.rot);
                quatRotateDegX(this.rot, this.pitch);
                quatRotateDegY(this.rot, this.yaw);
            }
        }

        let vx = 0.0, vy = 0.0, vz = 0.0;
        // movement on arrow keys or WASD
        if ($Input.keysHeld([$Input.CONSTANTS.K_UP, $Input.CONSTANTS.K_W]))
        {
            vz -= 1.0;
        }
        if ($Input.keysHeld([$Input.CONSTANTS.K_DOWN, $Input.CONSTANTS.K_S]))
        {
            vz += 0.8;
        }
        if ($Input.keysHeld([$Input.CONSTANTS.K_LEFT, $Input.CONSTANTS.K_A]))
        {
            vx -= 1.0;
        }
        if ($Input.keysHeld([$Input.CONSTANTS.K_RIGHT, $Input.CONSTANTS.K_D]))
        {
            vx += 1.0;
        }
        if ($Input.keyHeld($Input.CONSTANTS.K_Q))
        {
            vy -= 1.0;
        }
        if ($Input.keyHeld($Input.CONSTANTS.K_E))
        {
            vy += 1.0;
        }

        if (vx !== 0.0 || vy !== 0.0 || vz !== 0.0)
        {
            const yaw_cos = Math.cos(this.yaw * $3D.TO_RAD);
            const yaw_sin = Math.sin(this.yaw * $3D.TO_RAD);
            v3setXYZ(this.vel, 
                yaw_cos * vx - yaw_sin * vz, 
                vy, 
                yaw_sin * vx + yaw_cos * vz);

            v3addScaled(this.pos, this.vel, this.movementSpeed * dt);
        }

        // rotation
        m4setRotQ(this.mat4, this.rot);

        v3eqScaled($3D.temp.vec3, this.pos, -1.0);
        m4setPos($3D.temp.mat4, $3D.temp.vec3);
        m4setM4($3D.temp.mat4b, this.mat4);
        m4eqMultiply(this.mat4, $3D.temp.mat4b, $3D.temp.mat4);

        this.updateChildren(dt);
    }
}

// @end

// @build {
// class:FreeAxisNoClipCamera
// after:(SceneNode)
// include:(v3addScaled)
// include:(v3eqTransformM3)
// include:(quatSetRadXYZ)
// include:(quatEqInverse)
// include:(quatEqMultiply)
// include:(m3setRotQ)
// include:(m4setRotQ)
// include:(m4setM4)
// include:(m4eqMultiply)
// }

class FreeAxisNoClipCamera extends SceneNode 
{
    constructor(name) 
    {
        super(name);

        this.movementSpeed = 8.0;
        this.lookSpeed = 0.5;
        this.movementSpeedTurbo = 20.0;
    }

    update(dt)
    {
        let movespeed = this.movementSpeed;
        if ($Input.keyHeld($Input.CONSTANTS.K_SHIFT))
        {
            movespeed = this.movementSpeedTurbo;
        }

        // mouse look when pointer locked or button down
        if ($Input.pointerLockEnabled ||
            $Input.mouseHeld($Input.CONSTANTS.M_LEFT) ||
            $Input.mouseHeld($Input.CONSTANTS.M_RIGHT)) 
        {
            let movement = $Input.mouseMovement();
            if (movement[0] !== 0.0 || movement[1] !== 0.0)
            {
                quatSetDegXYZ($3D.temp.quat, movement[1] * this.lookSpeed, movement[0] * this.lookSpeed, 0.0);
                quatEqMultiply(this.rot, $3D.temp.quat, this.rot);
            }
        }

        let vx = 0.0, vy = 0.0, vz = 0.0;
        // movement on arrow keys or WASD
        if ($Input.keysHeld([$Input.CONSTANTS.K_UP, $Input.CONSTANTS.K_W]))
        {
            vz -= 1.0;
        }
        if ($Input.keysHeld([$Input.CONSTANTS.K_DOWN, $Input.CONSTANTS.K_S]))
        {
            vz += 0.8;
        }
        if ($Input.keysHeld([$Input.CONSTANTS.K_LEFT, $Input.CONSTANTS.K_A]))
        {
            vx -= 1.0;
        }
        if ($Input.keysHeld([$Input.CONSTANTS.K_RIGHT, $Input.CONSTANTS.K_D]))
        {
            vx += 1.0;
        }
        if ($Input.keyHeld($Input.CONSTANTS.K_Q))
        {
            vy -= 1.0;
        }
        if ($Input.keyHeld($Input.CONSTANTS.K_E))
        {
            vy += 1.0;
        }

        if (vx !== 0.0 || vy !== 0.0 || vz !== 0.0)
        {
            quatEqInverse($3D.temp.quat, this.rot);
            m3setRotQ($3D.temp.mat3, $3D.temp.quat);
            v3setXYZ($3D.temp.vec3, vx, vy, vz);
            v3eqTransformM3(this.vel, $3D.temp.vec3, $3D.temp.mat3);
            v3addScaled(this.pos, this.vel, movespeed * dt);
        }

        // rotation
        m4setRotQ(this.mat4, this.rot);

        //v3eqScaled($3D.temp.vec3, this.pos, -1.0);
        //m4setPos($3D.temp.mat4, $3D.temp.vec3);
        m4setInvPos($3D.temp.mat4, this.pos);
        m4setM4($3D.temp.mat4b, this.mat4);
        m4eqMultiply(this.mat4, $3D.temp.mat4b, $3D.temp.mat4);

        this.updateChildren(dt);
    }
}

// @end

// @build {
// class:FollowCamera
// after:(SceneCamera)
// include:(v3newXYZ)
// include:(v3setXYZ,v3setV,quatSetQ)
// include:(m4setView)
// include:(m3setRotQ)
// include:(quatRotateDegX)
// include:(v3eqTransformM3)
// include:(v3eqAdd)
// include:(v3eqSub,v3eqScaled,v3addScaled)
// include:(quatSetI,quatEqSlerp,quatEqMultiply)
// }

class FollowCamera extends SceneCamera 
{
    constructor(name) 
    {
        super(name);

        this.target = null;
        this.distance = 12.0;
        this.pitch = -20.0;
        this.trackingPos = v3newXYZ(0.0, 0.0, 0.0);
        this.trackingHeading = v3newXYZ(0.0, 0.0, 0.0, 1.0);

        this.velSpring = 2.0;
        this.rotSpring = 1.8;
    }

    setTarget(node, dist, pitch, reset)
    {
        this.target = node;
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
        if (this.target && this.target.pos && this.target.rot) 
        {
            quatSetQ(this.trackingHeading, this.target.rot);
            if (false) {
                quatRotateDegX(this.trackingHeading, this.pitch);
            } else {
                quatSetI($3D.temp.quat);
                quatRotateDegX($3D.temp.quat, this.pitch);
                quatEqMultiply(this.trackingHeading, this.trackingHeading, $3D.temp.quat);
            }

            m3setRotQ($3D.temp.mat3, this.trackingHeading);
            v3setXYZ($3D.temp.vec3, 0.0, 0.0, this.distance);
            v3eqTransformM3($3D.temp.vec3, $3D.temp.vec3, $3D.temp.mat3)
            v3eqAdd(this.trackingPos, this.target.pos, $3D.temp.vec3);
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
