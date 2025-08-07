// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class: BulletFactory
// after:(SceneNode)
// include:(MeshLoader)
// include:(Shader)
// include:(CyberTeam)
// include:(v3setXYZ,quatSetI)
// include:(v3new)
// include:(v3newV,v3newXYZ)
// include:(v3setV,v4setV)
// include:(m3new,m3setM3)
// include:(m4new)
// include:(m4setScaleV3)
// include:(m4setM3Pos)
// include:(v3scale)
// include:(v3add,v3addScaled)
// include:(v3eqTransformM3)
// }

class BulletFactory extends SceneNode
{
    constructor()
    {
        super();

        v3setXYZ(this.origin, 0.0, 0.0, 0.0);
        v3setXYZ(this.scale, 1.0, 1.0, 1.0);
        quatSetI(this.rot);

        this.time = 0.0;

        this.bullets = [];

        //this.storage = new Float32Array(this.bulletRecordSize() * this.maxBullets());
    }

    load()
    {
        this.mesh = this.scene.asset(MeshLoader.create("bullet.obj", 
        {
            cacheKey: "CyberBullet",
            transform: this._cubeToBulletTransform()
        }));
        this.shader = this.scene.asset(Shader.create(Shader));

        //this.shader = Shader.create(TextureShader);
        //this.shader = Shader.create(UVTestShader);
        // this.texture = TextureLoader.create("thick.png", $3D.gl.NEAREST);
    }

    _cubeToBulletTransform()
    {
        let transform = m4new();
        m4setScaleV3(transform, v3newXYZ(0.05, 0.05, 0.45));
        return transform;
    }

    createBullet(startPos, offset, inMat3, team)
    {
        let lifetime = 5.0;
        let endTime = this.time + lifetime;

        let pos = v3newV(startPos);
        v3add(pos, offset);
        
        let _mat3 = m3new();
        m3setM3(_mat3, inMat3);
        
        let vel = v3newXYZ(0.0, 0.0, -1.0);
        v3scale(vel, BulletFactory.BULLET_SPEED);
        v3eqTransformM3(vel, vel, _mat3);
        
        let endPos = v3new();
        v3setV(endPos, pos);
        v3addScaled(endPos, vel, lifetime);

        let bullet = {
            team: team,
            endTime: endTime,
            pos: pos,
            mat3: _mat3,
            vel: vel,
            endPos: endPos
        };

        this.bullets.push(bullet);

        return bullet;

        //$Logger.info("Created bullet #" + this.bullets.length);
    }

    update(dt)
    {
        this.time += dt;

        for (let i = 0; i < this.bullets.length; i++) 
        {
            let bullet = this.bullets[i];
            if (this.time >= bullet.endTime)
            {
                //$Logger.info("Removing bullet #" + (i+1));
                this.bullets.splice(i--, 1);
                // bullet.endPos
            }
            else
            {
                v3addScaled(bullet.pos, bullet.vel, dt);
            }
        }

        super.update(dt);
    }

    draw()
    {
        // super.draw();

        for (let i = 0; i < this.bullets.length; i++)
        {
            let bullet = this.bullets[i];

            m4setM3Pos(this.mat4, bullet.mat3, bullet.pos);

            //this.drawVec4[0] = bullet.color[0];
            //this.drawVec4[1] = bullet.color[1];
            //this.drawVec4[2] = bullet.color[2];

            let bulletColor = CyberTeam.getColorForTeam(bullet.team);
            v4setV(this.shader.uniforms.color.value, bulletColor);

            // m4setWorld(this.mat4, bullet.pos, bullet.rot, this.scale, this.origin);

            this.mesh.draw(this.mat4, this.shader);
        }
    }

    /*

    removeBullet()
    {

    }

    maxBullets() 
    {
        return 50;
    }

    bulletRecordSize()
    {
        return 32;
    }

    createBulletRecord(i)
    {

    }
    */
}

BulletFactory.BULLET_SPEED = 40.0;

// @end
