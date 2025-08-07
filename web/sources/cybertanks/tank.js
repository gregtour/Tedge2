// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:CyberTank
// after:(SceneNode)
// include:(PowerUp)
// include:(CyberTeam)
// include:(MeshPrimitives)
// include:(MeshLoader,TextureLoader)
// include:(CyberTankShader,TextureShader)
// include:(v4setV)
// include:(v3new)
// include:(v3setXYZ,v3setV)
// include:(v3scale)
// include:(v3addScaled)
// include:(v3eqTransformM3)
// include:(v3sub)
// include:(v3len)
// include:(quatNew)
// include:(quatSetI,quatSetQ)
// include:(quatSetRadX)
// include:(quatRotateRadY,quatRotateDegY)
// include:(quatRotateRadZ)
// include:(m3setM4,m3setRotQ,m3setM3)
// include:(m3eqMultiply)
// include:(m4setRotQ)
// include:(m3new,m4new)
// include:(v4setV)
// }

class CyberTank extends SceneNode
{
    constructor(name)
    {
        super(name);

        v3setXYZ(this.scale, 1.0, 1.0, 1.0);

        this.zoom = 1.0;
        this.mat3 = m3new();
        this.accel = v3new();
        this.rotv = 0.0;
        this.walkerPitch = 0.0;
        this.team = 0;
        this.health = CyberTank.STARTING_HEALTH;
        this.shootDelay = 0.0;
        this.thrust = CyberTank.BASE_THRUST;
        this.drag = CyberTank.BASE_DRAG;
        this.walkerAnimTime = 0.0;
        // this.rotSpeed = 2.0;
        this.maxSpeed = 100.0;
        this.maxSpeedSqr = (this.maxSpeed * this.maxSpeed);

        // tank hull
        this.hull = new SceneNode("CyberHull");
        this.hull.relative = true;
        this.hull.visible = true;
        this.addChild(this.hull);

        // shield bubble
        this.bubble = new SceneNode("ShieldBubble")
        //this.bubble.relative = true;
        this.bubble.visible = false;
        v3setXYZ(this.bubble.origin, 0.0, -0.2, 0.0);
        v3setXYZ(this.bubble.scale, 1.8, 1.8, 1.8);
        v3setXYZ(this.bubble.pos, 0.0, 0.0, 0.0);

        // cyber plane

        this.wing = new SceneNode("CyberWing");
        this.wing.relative = true;
        this.wing.visible = false;
        v3setXYZ(this.wing.origin, 0.0, 0.0, 0.0);
        v3setXYZ(this.wing.scale, 6.0, 0.10, 0.5);
        v3setXYZ(this.wing.pos, 0.0, 0.5, 0.0);
        this.addChild(this.wing);

        this.rotor1 = new SceneNode("CyberRotor1");
        this.rotor1.relative = true;
        this.rotor1.visible = false;
        v3setXYZ(this.rotor1.origin, 0.0, 0.0, 0.0);
        v3setXYZ(this.rotor1.scale, 1.5, 0.15, 0.025);
        v3setXYZ(this.rotor1.pos, -6.0, 0.5, -0.50);
        this.addChild(this.rotor1);

        this.rotor2 = new SceneNode("CyberRotor2");
        this.rotor2.relative = true;
        this.rotor2.visible = false;
        v3setXYZ(this.rotor2.origin, 0.0, 0.0, 0.0);
        v3setXYZ(this.rotor2.scale, 1.5, 0.15, 0.025);
        v3setXYZ(this.rotor2.pos, 6.0, 0.5, -0.50);
        this.addChild(this.rotor2);

        // cyber mech walker

        this.walkerBase = new SceneNode("CyberHullBase");
        this.walkerBase.relative = true;
        this.walkerBase.visible = false;
        v3setXYZ(this.walkerBase.origin, 0.0, 0.0, 0.0);
        v3setXYZ(this.walkerBase.scale, 0.8, 0.2, 1.0);
        v3setXYZ(this.walkerBase.pos, 0.0, -0.2, 0.0);
        this.hull.addChild(this.walkerBase);

        this.leg1a = new SceneNode("CyberLeg1A");
        this.leg1b = new SceneNode("CyberLeg1B");
        this.leg1b.relative = this.leg1a.relative = true;
        this.leg1b.visible = this.leg1a.visible = false;
        v3setXYZ(this.leg1a.origin, 0.0, 1.0, 0.0);
        v3setXYZ(this.leg1b.origin, 0.0, -1.0, 0.0);
        v3setXYZ(this.leg1a.scale, 0.15, 0.6, 0.2);
        v3setXYZ(this.leg1b.scale, 0.15, 0.6, 0.2);
        v3setXYZ(this.leg1a.pos, -1.0, -0.1, 0.0);
        v3setXYZ(this.leg1b.pos, -1.0, -2.5, 0.0);
        this.addChild(this.leg1a);
        this.addChild(this.leg1b);

        this.foot1 = new SceneNode("CyberFoot1");
        this.foot1.relative = true;
        this.foot1.visible = false;
        v3setXYZ(this.foot1.origin, 0.0, 1.0, 0.70);
        v3setXYZ(this.foot1.scale, 0.20, 0.10, 0.4);
        v3setXYZ(this.foot1.pos, -1.0, -2.5, 0.0);
        this.addChild(this.foot1);

        this.leg2a = new SceneNode("CyberLeg2A");
        this.leg2b = new SceneNode("CyberLeg2B");
        this.leg2b.relative = this.leg2a.relative = true;
        this.leg2b.visible = this.leg2a.visible = false;
        v3setXYZ(this.leg2a.origin, 0.0, 1.0, 0.0);
        v3setXYZ(this.leg2b.origin, 0.0, -1.0, 0.0);
        v3setXYZ(this.leg2a.scale, 0.15, 0.6, 0.2);
        v3setXYZ(this.leg2b.scale, 0.15, 0.6, 0.2);
        v3setXYZ(this.leg2a.pos, 1.0, -0.1, 0.0);
        v3setXYZ(this.leg2b.pos, 1.0, -2.5, 0.0);
        this.addChild(this.leg2a);
        this.addChild(this.leg2b);

        this.foot2 = new SceneNode("CyberFoot2");
        this.foot2.relative = true;
        this.foot2.visible = false;
        v3setXYZ(this.foot2.origin, 0.0, 1.0, 0.70);
        v3setXYZ(this.foot2.scale, 0.20, 0.10, 0.4);
        v3setXYZ(this.foot2.pos, 1.0, -2.5, 0.0);
        this.addChild(this.foot2);

        this.powerUpTime = 0.0;
        this.powerUp = PowerUp.NONE;
    }

    hullTransform()
    {
        let transform = m4new();
        let transformRot = quatNew();
        quatSetI(transformRot);
        quatRotateDegY(transformRot, -90.0);
        m4setRotQ(transform, transformRot);
        return transform;
    }

    load()
    {
        this.scene.blendRoot.addChild(this.bubble);

        this.texture = TextureLoader.create("thick.png", $3D.gl.NEAREST);
        this.shader = Shader.create(TextureShader);

        v4setV(this.color, CyberTeam.getColorForTeam(this.team));

        let boxModel = MeshPrimitives.create(MeshPrimitives.CUBE);

        let _this = this;
        this.walk((child) => {
            child.mesh = boxModel;
            child.shader = _this.shader;
            child.texture = _this.texture;
            v4setV(child.color, _this.color);
        }, DEFAULT, true);

        this.bubble.mesh = MeshGenerator.create(function(){}, {
            name: "CyberShieldBubble",
            method: MeshGenerator.METHOD_SPHERE,
            subdivisions: 1
        });

        //MeshPrimitives.create(MeshPrimitives.ICOSAHEDRON);
        this.bubble.mesh.wireframe = true;
        this.bubble.shader = Shader.create(Shader);
        this.bubble.texture = null;

        this.hull.mesh = MeshLoader.create("tank.obj", {
            cacheKey: "CyberTank",
            transform: this.hullTransform()
        });

        this.scene.asset(this.hull.mesh);
        this.scene.asset(this.shader);
        this.scene.asset(this.texture);
        this.scene.asset(boxModel);
        this.scene.asset(this.bubble.mesh);
        this.scene.asset(this.bubble.shader);
        //this.scene.asset(this.textureB);
    }

    get powerUp()
    {
        return this._powerUp;
    }

    set powerUp(ability)
    {
        const prevAbility = this._powerUp;
        if (ability !== prevAbility)
        {
            if (prevAbility === PowerUp.PLANE)
            {
                this.wing.visible = false;
                this.rotor1.visible = false;
                this.rotor2.visible = false;
                this.thrust = CyberTank.BASE_THRUST;
            }
            else if (prevAbility === PowerUp.WALKER)
            {
                this.walkerBase.visible = false;
                this.leg1b.visible = this.leg1a.visible = false;
                this.leg2b.visible = this.leg2a.visible = false;
                this.foot2.visible = this.foot1.visible = false;
                v3setXYZ(this.origin, 0.0, 0.0, 0.0);
                //v3setXYZ(this.hull.scale, 1.0, 1.0, 1.0);
                //v3setXYZ(this.hull.pos, 0.0, 0.0, 0.0);
                quatSetI(this.hull.rot);
                this.thrust = CyberTank.BASE_THRUST;
                this.drag = CyberTank.BASE_DRAG;
                this.zoom = 1.0;
            }
            else if (prevAbility === PowerUp.BOOST)
            {
                this.thrust = CyberTank.BASE_THRUST;
            }
            else if (prevAbility === PowerUp.SHIELD)
            {
                this.bubble.visible = false;
                if (this.health > CyberTank.STARTING_HEALTH) 
                {
                    this.health = CyberTank.STARTING_HEALTH;
                }
            }
            else if (prevAbility === PowerUp.STEALTH)
            {
                this.hull.mesh.wireframe = false;
            }

            this._powerUp = ability;

            if (ability === PowerUp.PLANE)
            {
                this.wing.visible = true;
                this.rotor1.visible = true;
                this.rotor2.visible = true;
                this.thrust = CyberTank.PLANE_THRUST;
            }
            else if (ability === PowerUp.WALKER)
            {
                this.walkerAnimTime = 0.0;
                this.walkerPitch = 0.0;
                this.walkerBase.visible = true;
                this.leg1b.visible = this.leg1a.visible = true;
                this.leg2b.visible = this.leg2a.visible = true;
                this.foot2.visible = this.foot1.visible = true;
                v3setXYZ(this.origin, 0.0, -2.5, 0.0);
                //v3setXYZ(this.hull.scale, 1.0, 1.0, 0.8);
                //v3setXYZ(this.hull.pos, 0.0, 0.20, 0.0);
                this.thrust = CyberTank.MECH_THRUST;
                this.drag = CyberTank.MECH_DRAG;
                this.zoom = 0.5;
            }
            else if (ability === PowerUp.SHIELD)
            {
                this.bubble.visible = true;
                this.health += CyberTank.SHIELD_HEALTH;
            }
            else if (ability === PowerUp.STEALTH)
            {
                this.hull.mesh.wireframe = true;
                this.powerUpTime = CyberTank.STEALTH_TIME;
            }
            else if (ability === PowerUp.BOOST)
            {
                this.thrust = CyberTank.BOOST_THRUST;
                this.powerUpTime = CyberTank.BOOST_TIME;
            }
            else if (ability === PowerUp.RAPID)
            {
                this.powerUpTime = CyberTank.RAPID_TIME;
            }
        }
    }

    update(dt)
    {
        // max speed:
        /*
        let lenSqr = v3len2(this.vel);
        if (lenSqr > this.maxSpeedSqr) {
            v3norm(this.vel);
            v3eqScaled(this.vel, this.vel, this.maxSpeed);
        }
        */

        v3addScaled(this.pos, this.vel, dt);
        v3addScaled(this.vel, this.accel, dt);
        v3addScaled(this.vel, this.vel, -this.drag * dt);
        quatRotateRadY(this.rot, this.rotv * dt);

        if (this.powerUp === PowerUp.PLANE)
        {
            let speed = v3len(this.vel) * dt;
            quatRotateRadZ(this.rotor1.rot, speed);
            quatRotateRadZ(this.rotor2.rot, -speed);
        }
        else if (this.powerUp === PowerUp.WALKER)
        {
            let speed = v3len(this.vel); // * dt;
            let walkFloat = 2.0 * this.walkerAnimTime - ((2.0 * this.walkerAnimTime) | 0);
            if (speed > 0.005 || (walkFloat > 0.08 && walkFloat < 0.92))
            {
                this.walkerAnimTime += dt;
                let a1 = 0.34 * (1 + Math.sin(6.283 * this.walkerAnimTime));
                let a2 = 0.34 * (1 + Math.sin(6.283 * (this.walkerAnimTime + 0.5)));
                let z1 = 0.70 * Math.sin(a1);
                let z2 = 0.70 * Math.sin(a2);
                quatSetRadX(this.leg1a.rot, a1);
                quatSetRadX(this.leg1b.rot, -0.20 * a1 - 0.05);
                quatSetRadX(this.foot1.rot, -0.20 * a1 - 0.05);
                quatSetRadX(this.leg2a.rot, a2);
                quatSetRadX(this.leg2b.rot, -0.20 * a2 - 0.05);
                quatSetRadX(this.foot2.rot, -0.20 * a2 - 0.05);
                v3setXYZ(this.leg1b.pos, -1.0, -2.5 + 0.8 * z1, -z1);
                v3setXYZ(this.foot1.pos, -1.0, -2.5 + 0.8 * z1, -z1);
                v3setXYZ(this.leg2b.pos, 1.0, -2.5 + 0.8 * z2, -z2);
                v3setXYZ(this.foot2.pos, 1.0, -2.5 + 0.8 * z2, -z2);
            }
            else
            {
                quatSetI(this.leg1a.rot);
                quatSetI(this.leg1b.rot);
                quatSetI(this.foot1.rot);
                quatSetI(this.leg2a.rot);
                quatSetI(this.leg2b.rot);
                quatSetI(this.foot2.rot);
                v3setXYZ(this.leg1b.pos, -1.0, -2.5, 0.0);
                v3setXYZ(this.foot1.pos, -1.0, -2.5, 0.0);
                v3setXYZ(this.leg2b.pos, 1.0, -2.5, 0.0);
                v3setXYZ(this.foot2.pos, 1.0, -2.5, 0.0);
            }
        }
        else if (this.powerUp === PowerUp.SHIELD)
        {
            this.bubble.color[3] = 0.20;
            v3setV(this.bubble.pos, this.pos);
            quatSetQ(this.bubble.rot, this.rot);
            if (this.health <= CyberTank.STARTING_HEALTH)
            {
                this.powerUp = PowerUp.NONE;
            }
        }
        else if (this.powerUp === PowerUp.BOOST
            || this.powerUp === PowerUp.RAPID 
            || this.powerUp === PowerUp.STEALTH)
        {
            if (this.powerUp === PowerUp.STEALTH)
            {

            }

            this.powerUpTime -= dt;
            if (this.powerUpTime <= 0.0) 
            {
                this.powerUp = PowerUp.NONE;
            }
        }

        super.update(dt);
    }
}
CyberTank.SHOOT_TIME = 0.25;
CyberTank.RAPID_FIRE_TIME = 0.10;
CyberTank.BASE_THRUST = 35.0;
CyberTank.PLANE_THRUST = 40.0;
CyberTank.MECH_THRUST = 20.0;
CyberTank.BOOST_THRUST = 70.0;
CyberTank.BASE_DRAG = 2.0;
CyberTank.MECH_DRAG = 4.0;
CyberTank.STARTING_HEALTH = 5;
CyberTank.SHIELD_HEALTH = 4;
CyberTank.STEALTH_TIME = 15.0;
CyberTank.BOOST_TIME = 10.0;
CyberTank.RAPID_TIME = 8.0;

// @end

// @build {
// class:PlayerTank
// after:(CyberTank)
// include:($Input)
// include:(v3new,m3new)
// }

class PlayerTank extends CyberTank
{
    constructor(name)
    {
        super(name);

        this.team = 1;

        this.currentCannon = 0;
        this.bulletOffset = v3new();
        this.bulletMat3 = m3new();
    }

    update(dt)
    {
        this.rotv = 0.0;
        v3setXYZ(this.accel, 0.0, 0.0, 0.0);

        // @define:BACKWARD_SPEED [0.46]

        if ($Input.keysHeld([$Input.CONSTANTS.K_UP, $Input.CONSTANTS.K_W]))
        {
            this.accel[2] -= 1.0;
        }
        if ($Input.keysHeld([$Input.CONSTANTS.K_DOWN, $Input.CONSTANTS.K_S]))
        {
            this.accel[2] += 1.0;
        }
        if ($Input.keysHeld([$Input.CONSTANTS.K_LEFT, $Input.CONSTANTS.K_A]))
        {
            this.rotv += 2.0;
        }
        if ($Input.keysHeld([$Input.CONSTANTS.K_RIGHT, $Input.CONSTANTS.K_D]))
        {
            this.rotv -= 2.0;
        }

        // @define:DEADZONE [0.33]
        // @define:DEADZONE2 [0.11]
        
        let touchJoy = $Input.touchRegionPosition($Input.CONSTANTS.V_JOYSTICK);
        let joyDist2 = touchJoy[0] * touchJoy[0] + touchJoy[1]*touchJoy[1];
        if (joyDist2 > DEADZONE2)
        {
            this.rotv = -2.0 * touchJoy[0];
            this.accel[2] = touchJoy[1];
        }

        if (this.powerUp === PowerUp.WALKER)
        {
            if ($Input.keysHeld([
                    $Input.CONSTANTS.K_SHIFT,
                    $Input.CONSTANTS.K_LSHIFT,
                    $Input.CONSTANTS.K_RSHIFT])
                || $Input.touchRegionHeld($Input.CONSTANTS.V_BUTTON2))
            {
                let panning = this.accel[2];

                this.walkerPitch -= panning * dt; 

                if (this.walkerPitch > 0.70) this.walkerPitch = 0.70;
                if (this.walkerPitch < -0.50) this.walkerPitch = -0.50

                quatSetRadX(this.hull.rot, this.walkerPitch);

                this.accel[2] = 0.0;
            }
        }

        if (this.accel[2] > 0.0) 
        {
            this.accel[2] *= BACKWARD_SPEED;
        }

        m3setM4(this.mat3, this.mat4);
        v3scale(this.accel, this.thrust);
        v3eqTransformM3(this.accel, this.accel, this.mat3);

        super.update(dt);

        $Net.send({
            type: "tank",
            team: this.team,
            power: this.powerUp,
            pos: this.pos,
            rot: this.rot,
            vel: this.vel,
            rotv: this.rotv,
            accel: this.accel,
            walkerPitch: this.walkerPitch
        }, "PlayerTank");

        if (this.shootDelay <= 0.0)
        {
            if ($Input.keyHeld($Input.CONSTANTS.K_SPACE) || 
                $Input.touchRegionHeld($Input.CONSTANTS.V_BUTTON1))
            {

                // pew pew
                m3setM4(this.bulletMat3, this.mat4);
                v3setXYZ(this.bulletOffset, 0.70 * this.currentCannon - 0.35, 0.35, -1.7);
                if (this.powerUp === PowerUp.WALKER)
                {
                    m3setRotQ($3D.temp.mat3, this.hull.rot);
                    m3setM3($3D.temp.mat3b, this.bulletMat3);
                    m3eqMultiply(this.bulletMat3, $3D.temp.mat3b, $3D.temp.mat3);
                    v3sub(this.bulletOffset, this.origin);
                    //v3add(this.bulletOffset, this.hull.pos)
                }
                v3eqTransformM3(this.bulletOffset, this.bulletOffset, this.bulletMat3);
                
                let bullet = this.scene.bulletFactory.createBullet(
                    this.pos, 
                    this.bulletOffset,
                    this.bulletMat3, 
                    this.team);

                $Net.send({
                    type: "bullet",
                    team: this.team,
                    pos: bullet.pos,
                    vel: bullet.vel,
                    mat3: bullet.mat3,
                    endPos: bullet.endPos
                }, false);

                this.shootDelay = (this.powerUp === PowerUp.RAPID ? 
                    CyberTank.RAPID_FIRE_TIME : 
                    CyberTank.SHOOT_TIME);
                this.currentCannon = (this.currentCannon + 1) % 2;
            }
        }
        else
        {
            this.shootDelay -= dt;
        }
    }
}

// @end

// @build {
// class:NetTank
// after:(CyberTank)
// include:()
// }

class NetTank extends CyberTank
{
    constructor(name)
    {
        super(name);
    }

    update(dt)
    {
        super.update(dt);
    }
}

// @end
