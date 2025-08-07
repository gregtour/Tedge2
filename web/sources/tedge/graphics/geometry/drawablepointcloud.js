// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:DrawablePointCloud
// after:()
// include:(Shader)
// include:($Logger,$3D)
// }

class DrawablePointCloud
{
    constructor(vertexArray, normalArray, indexArray)
    {
        this.shader = null;
        this.vertexBuffer = null;
        this.normalBuffer = null;
        this.vertexArray = vertexArray || null;
        this.normalArray = normalArray || null;
        this.indexArray = indexArray || null;
        this.mutated = false;

        this.shader = Shader.create(Shader);
        this.normalShader = Shader.create(NormalTestShader);
    }

    setVertexArray(vertexArray)
    {
        this.vertexArray = vertexArray;
    }

    setNormalArray(normalArray)
    {
        this.normalArray = normalArray;
    }

    setIndexArray(indexArray)
    {
        this.indexArray = indexArray;
    }

    buffer()
    {
        if (this.vertexArray !== null)
        {
            if (this.vertexBuffer === null) 
            {
                this.vertexBuffer = $3D.gl.createBuffer();
            }

            $3D.gl.bindBuffer($3D.gl.ARRAY_BUFFER, this.vertexBuffer);
            $3D.gl.bufferData($3D.gl.ARRAY_BUFFER, this.vertexArray, $3D.gl.DYNAMIC_DRAW);
        }

        if (this.normalArray !== null)
        {
            if (this.normalBuffer === null)
            {
                this.normalBuffer = $3D.gl.createBuffer();
            }

            $3D.gl.bindBuffer($3D.gl.ARRAY_BUFFER, this.normalBuffer);
            $3D.gl.bufferData($3D.gl.ARRAY_BUFFER, this.normalArray, $3D.gl.DYNAMIC_DRAW);
        }

        if (this.indexArray !== null)
        {
            if (this.indexBuffer === null)
            {
                this.indexBuffer = $3D.gl.createBuffer();
            }

            $3D.gl.bindBuffer($3D.gl.ELEMENT_ARRAY_BUFFER, this.indexBuffer);
            $3D.gl.bufferData($3D.gl.ELEMENT_ARRAY_BUFFER, this.indexArray, $3D.gl.DYNAMIC_DRAW);
        }
    }

    draw(worldMatrix, color4)
    {
        if (this.vertexBuffer === null || 
            this.vertexArray === null ||
            !this.shader.isReady ||
            !this.normalShader.isReady)
        {
            return;
        }

        let shader = (this.normalArray !== null && this.normalBuffer !== null) ? 
            this.normalShader : 
            this.shader;

        shader.uniforms.perspectiveMatrix.value = $3D.preferredPMatrix;
        shader.uniforms.cameraViewMatrix.value = $3D.cameraViewMatrix;
        shader.uniforms.worldMatrix.value = worldMatrix || $3D.IDENTITY.mat4;

        v4setV(shader.uniforms.color.value, color4);

        shader.bind();

        $3D.gl.bindBuffer($3D.gl.ARRAY_BUFFER, this.vertexBuffer);
        $3D.gl.vertexAttribPointer(
            shader.attribs.vertex.location, 
            3, 
            $3D.gl.FLOAT, 
            false, 0, 0);

        if (shader.attribs.normal)
        {
            $3D.gl.bindBuffer($3D.gl.ARRAY_BUFFER, this.normalBuffer);
            $3D.gl.vertexAttribPointer(
                shader.attribs.normal.location, 
                3, 
                $3D.gl.FLOAT, 
                false, 0, 0);
        }

        const count = (this.vertexArray.length / 3) | 0;
        $3D.gl.drawArrays($3D.gl.POINTS, 0, count);

        if (this.indexArray && this.indexBuffer)
        {
            let indexCount = this.indexArray.length;
            $3D.gl.bindBuffer($3D.gl.ELEMENT_ARRAY_BUFFER, this.indexBuffer);
            $3D.gl.drawElements($3D.gl.TRIANGLES, indexCount, $3D.gl.UNSIGNED_SHORT, 0);
        }
    }
}

// @end
