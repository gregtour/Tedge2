// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:SceneNode
// after:()
// include:(v3new,v3newXYZ,v4newRGBA)
// include:(m4new,quatNew)
// include:(v3setV,v4setV,quatSetQ,m4setM4)
// include:(m4setWorld)
// include:(m4setM4,m4eqMultiply)
// }

class SceneNode 
{
    constructor(name, scene)
    {
        this.name = name || this.constructor.name;
        this.scene = scene || null;
        this.sceneParent = null;
        this.sceneChildren = [];
        this.mesh = null;
        this.shader = null;
        this.texture = null;
        this.visible = true;

        this.pos = v3newXYZ(0.0, 0.0, 0.0);
        this.rot = quatNew();
        this.scale = v3newXYZ(1.0, 1.0, 1.0);
        this.origin = v3newXYZ(0.0, 0.0, 0.0);
        this.vel = v3newXYZ(0.0, 0.0, 0.0);
        this.mat4 = m4new();
        this.color = v4newRGBA(1.0, 1.0, 1.0, 1.0);
        // quatSetDegXYZ(this.rot, 0.0, 0.0, 0.0);
        //m4setI(this.mat4);
        this.absolute = true;
    }

    set relative(b) 
    {
        this.absolute = !b;
    }
    
    clone()
    {
        $Logger.warn("Clone method is unstable.");

        let clone = new this.constructor(this.name + " clone");
        clone.mesh = this.mesh;
        clone.shader = this.shader;
        clone.texture = this.texture;

        this.sceneParent.addChild(clone);
        v3setV(clone.pos, this.pos);
        v3setV(clone.origin, this.origin);
        v3setV(clone.vel, this.vel);
        quatSetQ(clone.rot, this.rot);
        v3setV(clone.scale, this.scale);
        m4setM4(clone.mat4, this.mat4);
        v4setV(clone.color, this.color);

        return clone;
    }
    // @if [DEVO]
    // @endif

    unload()
    {
        // $Event.removeSubscriber(this);

        this.sceneParent = null;
        this.unloadChildren();
        this.sceneChildren = null;
    }

    unloadChildren()
    {
        if (this.sceneChildren && this.sceneChildren.length > 0) {
            for (let child of this.sceneChildren)
            {
                child.unload();
            }
        }
    }

    add(c) { this.addChild(c); }
    addChild(child) 
    {
        this.sceneChildren.push(child);
        
        child.sceneParent = this;
        child.scene = this.scene;
        
        if (child.onAdd) 
        {
            child.onAdd();
        }

        let _this = this;
        child.walk(function (subnode) {
            subnode.scene = _this.scene;
        });
    }

    walk(iterator, acc, ignoreSelf)
    {
        if (!ignoreSelf) {
            acc = iterator(this, acc);
        }

        if (this.sceneChildren && this.sceneChildren.length > 0)
        {
            for (let child of this.sceneChildren)
            {
                acc = child.walk(iterator, acc);
            }
        }

        return acc;
    }

    getMatrix() 
    {
        return (this.mat4);
    }

    update(dt) 
    {
        m4setWorld(this.mat4, this.pos, this.rot, this.scale, this.origin);

        if (!this.absolute && this.sceneParent) 
        {
            m4setM4($3D.temp.mat4, this.mat4);
            m4eqMultiply(this.mat4, this.sceneParent.getMatrix(), $3D.temp.mat4);
        }

        this.updateChildren(dt);
    }

    updateChildren(dt)
    {
        for (let child of this.sceneChildren)
        {
            child.update(dt);
        }
    }

    draw()
    {
        if (this.visible && this.mesh && this.shader)
        {
            // @if [CAREFUL]
            let bReady = (this.mesh.isReady && this.shader.isReady) &&
                         (!this.texture || this.texture.isReady);
            if (!bReady) 
            {
                $Logger.error("Attempt to render unbuffered resources.");
            }
            // @endif
            if (this.shader.uniforms.color)
            {
                v4setV(this.shader.uniforms.color.value, this.color);
            }
            this.mesh.draw(this.mat4, this.shader, this.texture);
        }

        this.drawChildren();
    }

    drawChildren()
    {
        for (let child of this.sceneChildren)
        {
            child.draw();
        }
    }
}

// @end
