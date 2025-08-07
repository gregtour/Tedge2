// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// function:CloneMesh
// after:()
// include:()
// }

function CloneMesh(mesh, name)
{
    name = name || (mesh.name + " Clone");

    let clone = new mesh.constructor(name, mesh.bufferMode);
    const stats = mesh.stats || mesh.validate();

    if (stats.bHasIndices) 
    {
        clone.geometry.indices = mesh.geometry.indices.slice();
    }
    if (stats.bHasVertices) 
    {
        clone.geometry.vertices = mesh.geometry.vertices.slice();
    }
    if (stats.bHasNormals) 
    {
        clone.geometry.normals = mesh.geometry.normals.slice();
    }
    if (stats.bHasNormals) 
    {
        clone.geometry.uvs = mesh.geometry.uvs.slice();
    }
    if (stats.bHasColors) 
    {
        clone.geometry.colors = mesh.geometry.colors.slice();
    }
    if (stats.bHasBoneIds) 
    {
        clone.geometry.boneIds = mesh.geometry.boneIds.slice();
    }
    if (stats.bHasBoneWeights) 
    {
        clone.geometry.boneWeights = mesh.geometry.boneWeights.slice();
    }

    clone.isBuffered = false;

    return clone;
}

// @end

// @build {
// class:Mesh
// after:(StreamingAsset)
// include:(v3newXYZ,v3setXYZ)
// include:($Logger,$3D)
// }

class Mesh extends StreamingAsset
{

    constructor(name, optBufferMode)
    {
        super(name);

        this.isBuffered = false;
        this.isGenerated = false;
        this.bufferMode = optBufferMode || $3D.gl.STATIC_DRAW;

        this.geometry = 
        {
            indices: [],
            vertices: [], 
            normals: [], 
            uvs: [],
            colors: [],
            boneIds: [],
            boneWeights: []
        };

        this.buffers = 
        {
            indices: null,
            vertices: null, 
            normals: null, 
            uvs: null,
            colors: null,
            boneIds: null,
            boneWeights: null
        };

// @if [DEVO]
        this.wireframe = false;
        this.geometry.wireframeIndices = [];
        this.buffers.wireframeIndices = null;
// @endif

        this.indexFormat = $3D.gl.UNSIGNED_SHORT;
        this.vertexFormat = $3D.gl.FLOAT;
        this.normalFormat = $3D.gl.FLOAT;
        this.uvFormat = $3D.gl.FLOAT;
        this.colorFormat = $3D.gl.UNSIGNED_BYTE;
        this.boneIdFormat = $3D.gl.UNSIGNED_BYTE;
        this.boneWeightFormat = $3D.gl.FLOAT;

        this.primitive = $3D.gl.TRIANGLES;

        this.primitiveDimension = 3;
        this.vertexDimension = 3;
        this.normalDimension = 3;
        this.uvDimension = 2;
        this.colorDimension = 4;
        this.boneDimension = 1;
    }

    validate()
    {
        let mesh = this;
        let result = 
        {
            bIsValid: true,

            bHasIndices: false,
            bHasVertices: false,
            bHasNormals: false,
            bHasUVs: false,
            bHasColors: false,
            bHasBoneIds: false,
            bHasBoneWeights: false,
            
            bIndicesValid: true,
            bVerticesValid: true,
            bNormalsValid: true,
            bUVsValid: true,
            bColorsValid: true,
            bBoneIdsValid: true,
            bBoneWeightsValid: true,

            iNumPrimitives: 0,
            iNumIndices: 0,
            iNumVertices: 0,
            iNumNormals: 0,
            iNumUVs: 0,
            iNumColors: 0,
            iNumBoneIds: 0,
            iNumBoneWeights: 0
        };

        result.bHasIndices = (mesh.geometry.indices && mesh.geometry.indices.length > 0);
        result.bHasVertices = (mesh.geometry.vertices && mesh.geometry.vertices.length > 0);
        result.bHasNormals = (mesh.geometry.normals && mesh.geometry.normals.length > 0);
        result.bHasUVs = (mesh.geometry.uvs && mesh.geometry.uvs.length > 0);
        result.bHasColors = (mesh.geometry.colors && mesh.geometry.colors.length > 0);
        result.bHasBoneIds = (mesh.geometry.boneIds && mesh.geometry.boneIds.length > 0);
        result.bHasBoneWeights = (mesh.geometry.boneWeights && mesh.geometry.boneWeights.length > 0);

        // @if[CAREFUL]
        if (mesh.primitive === $3D.gl.TRIANGLES)
        {
            if (mesh.primitiveDimension !== 3)
            {
                $Logger.info("Mesh '" + mesh.name + "' has weird dimension for triangles.");
            }
        }
        else
        {
            $Logger.info("Mesh '" + mesh.name + "' has non-standard drawing primitive.");
        }
        // @endif

        if (result.bHasVertices) 
        {
            // @if[CAREFUL]
            if (mesh.vertexDimension !== 3) 
            {
                $Logger.info("Mesh '" + mesh.name + "' has non-standard vertex dimension.");
            }
            if (mesh.vertexFormat !== $3D.gl.FLOAT)
            {
                $Logger.info("Mesh '" + mesh.name + "' has non-standard vertex data type.");
            }

            if ((mesh.geometry.vertices.length % mesh.vertexDimension) !== 0)
            {
                $Logger.warn("Mesh '" + mesh.name + "' has invalid vertex length count.");
                result.bIsValid = false;
                result.bVerticesValid = false;
            }
            else
            {
            // @endif
                result.iNumVertices = (mesh.geometry.vertices.length / mesh.vertexDimension) | 0;
            // @if[CAREFUL]
                for (let i = 0; i < mesh.geometry.vertices.length; i++)
                {
                    if (isNaN(mesh.geometry.vertices[i])) 
                    {
                        $Logger.warn("Mesh '" + mesh.name + "' has NaN vertex data.");
                        result.bIsValid = false;
                        result.bVerticesValid = false;
                    }
                }
            }
            // @endif
        }
        // @if[CAREFUL]
        else
        {
            $Logger.warn("Mesh '" + mesh.name + "' has no vertex data.");
            result.bIsValid = false;
            result.bVerticesValid = false;
        }
        // @endif

        if (result.bHasNormals)
        {
            // @if[CAREFUL]
            if (mesh.normalDimension !== 3)
            {
                $Logger.info("Mesh '" + mesh.name + "' has non-standard normal dimension.");
            }
            if (mesh.normalFormat !== $3D.gl.FLOAT)
            {
                $Logger.info("Mesh '" + mesh.name + "' has non-standard normal data type.");
            }

            if ((mesh.geometry.normals.length % mesh.normalDimension) !== 0)
            {
                $Logger.warn("Mesh '" + mesh.name + "' has invalid normal length count.");
                result.bIsValid = false;
                result.bNormalsValid = false;
            }
            // @endif
            result.iNumNormals = (mesh.geometry.normals.length / mesh.normalDimension) | 0;
            // @if[CAREFUL]
            for (let i = 0; i < mesh.geometry.normals.length; i++)
            {
                if (isNaN(mesh.geometry.normals[i]))
                {
                    $Logger.warn("Mesh '" + mesh.name + "' has NaN normal data.");
                    result.bIsValid = false;
                    result.bNormalsValid = false;
                }
            }

            if (result.iNumNormals !== result.iNumVertices)
            {
                $Logger.warn("Mesh '" + mesh.name + "' has mismatching normal and vertex count.");
                result.bIsValid = false;
                result.bNormalsValid = false;
            }
            // @endif
        }

        if (result.bHasUVs) 
        {
            // @if[CAREFUL]
            if (mesh.uvDimension !== 2)
            {
                $Logger.info("Mesh '" + mesh.name + "' has non-standard UV dimension.");
            }
            if (mesh.uvFormat !== $3D.gl.FLOAT)
            {
                $Logger.info("Mesh '" + mesh.name + "' has non-standard uv data type.");
            }

            if ((mesh.geometry.uvs.length % mesh.uvDimension) !== 0)
            {
                $Logger.warn("Mesh '" + mesh.name + "' has invalid UV length count.");
                result.bIsValid = false;
                result.bUVsValid = false;
            }
            // @endif
            result.iNumUVs = (mesh.geometry.uvs.length / mesh.uvDimension) | 0;
            // @if[CAREFUL]
            for (let i = 0; i < mesh.geometry.uvs.length; i++)
            {
                if (isNaN(mesh.geometry.uvs[i]))
                {
                    $Logger.warn("Mesh '" + mesh.name + "' has NaN UV data.");
                    result.bIsValid = false;
                    result.bUVsValid = false;
                }
            }

            if (result.iNumUVs !== result.iNumVertices)
            {
                $Logger.warn("Mesh '" + mesh.name + "' has mismatching UV and vertex count.");
                result.bIsValid = false;
                result.bUVsValid = false;
            }
            // @endif
        }

        if (result.bHasColors)
        {
            // @if[CAREFUL]
            if (mesh.colorDimension !== 4)
            {
                $Logger.info("Mesh '" + mesh.name + "' has non-standard color dimension.");
            }
            if (mesh.colorFormat !== $3D.gl.UNSIGNED_BYTE)
            {
                $Logger.info("Mesh '" + mesh.name + "' has non-standard color data type.");
            }

            if ((mesh.geometry.colors.length % mesh.colorDimension) !== 0)
            {
                $Logger.warn("Mesh '" + mesh.name + "' has invalid color length count.");
                result.bIsValid = false;
                result.bColorsValid = false;
            }
            // @endif
            result.iNumColors = (mesh.geometry.color.length / mesh.colorDimension) | 0;
            // @if[CAREFUL]
            for (let i = 0; i < mesh.geometry.colors.length; i++)
            {
                if (isNaN(mesh.geometry.colors[i]))
                {
                    $Logger.warn("Mesh '" + mesh.name + "' has NaN color data.");
                    result.bIsValid = false;
                    result.bColorsValid = false;
                }
            }

            if (result.iNumColors !== result.iNumVertices)
            {
                $Logger.warn("Mesh '" + mesh.name + "' has mismatching color and vertex count.");
                result.bIsValid = false;
                result.bColorsValid = false;
            }
            // @endif
        }

        if (result.bHasBoneIds)
        {
            // @if[CAREFUL]
            if (mesh.boneIdFormat !== $3D.gl.UNSIGNED_BYTE)
            {
                $Logger.info("Mesh '" + mesh.name + "' has non-standard boneId data type.");
            }
            if ((mesh.geometry.boneIds.length % mesh.boneDimension) !== 0)
            {
                $Logger.warn("Mesh '" + mesh.name + "' has invalid boneId length count.");
                result.bIsValid = false;
                result.bBoneIdsValid = false;
            }
            // @endif
            result.iNumBoneIds = (mesh.geometry.boneIds.length / mesh.boneDimension) | 0;
            // @if[CAREFUL]
            for (let i = 0; i < mesh.geometry.boneIds.length; i++)
            {
                if (isNaN(mesh.geometry.boneIds[i]))
                {
                    $Logger.warn("Mesh '" + mesh.name + "' has NaN boneId data.");
                    result.bIsValid = false;
                    result.bBoneIdsValid = false;
                }
            }

            if (result.iNumBoneIds !== result.iNumVertices)
            {
                $Logger.warn("Mesh '" + mesh.name + "' has mismatching boneId and vertex count.");
                result.bIsValid = false;
                result.bBoneIdsValid = false;
            }
            // @endif
        }

        if (result.bHasBoneWeights)
        {
            // @if[CAREFUL]
            if (!result.bHasBoneIds)
            {
                $Logger.info("Mesh '" + mesh.name + "' has bone weights but no bone ids.");
            }
            if (mesh.boneWeightFormat !== $3D.gl.FLOAT)
            {
                $Logger.info("Mesh '" + mesh.name + "' has non-standard bone weight data type.");
            }

            if ((mesh.geometry.boneWeights.length % mesh.boneDimension) !== 0)
            {
                $Logger.warn("Mesh '" + mesh.name + "' has invalid boneWeights length count.");
                result.bIsValid = false;
                result.bBoneWeightsValid = false;
            }
            // @endif
            result.iNumBoneWeights = (mesh.geometry.boneWeights.length / mesh.boneDimension) | 0;
            // @if[CAREFUL]
            for (let i = 0; i < mesh.geometry.boneWeights.length; i++)
            {
                if (isNaN(mesh.geometry.boneWeights[i]))
                {
                    $Logger.warn("Mesh '" + mesh.name + "' has NaN boneWeight data.");
                    result.bIsValid = false;
                    result.bBoneWeightsValid = false;
                }
            }

            if (result.iNumBoneWeights !== result.iNumVertices)
            {
                $Logger.warn("Mesh '" + mesh.name + "' has mismatching boneWeight and vertex count.");
                result.bIsValid = false;
                result.bBoneWeightsValid = false;
            }
            // @endif
        }

        if (result.bHasIndices) 
        {
            // @if[CAREFUL]
            if (mesh.primitiveDimension !== 3)
            {
                $Logger.info("Mesh '" + mesh.name + "' has non-standard indexed primitive dimension.");
            }
            if (mesh.indexFormat !== $3D.gl.UNSIGNED_SHORT)
            {
                $Logger.info("Mesh '" + mesh.name + "' has non-standard index data type.");
            }
            // @endif

            result.iNumIndices = mesh.geometry.indices.length;

            // @if[CAREFUL]
            if ((result.iNumIndices % mesh.primitiveDimension) !== 0)
            {
                $Logger.warn("Mesh '" + mesh.name + "' has non-multiple of primitive index count.");
                result.bIsValid = false;
                result.bIndicesValid = false;
            }

            for (let i = 0; i < result.iNumIndices; i++)
            {
                let indexValue = mesh.geometry.indices[i];
                if (isNaN(indexValue))
                {
                    $Logger.warn("Mesh '" + mesh.name + "' has NaN vertex index value.");
                    result.bIsValid = false;
                    result.bIndicesValid = false;
                }

                if (indexValue < 0 || indexValue >= result.iNumVertices)
                {
                    $Logger.warn("Mesh '" + mesh.name + "' has index outside of vertex range.");
                    result.bIsValid;
                    result.bIndicesValid = false;
                }
            }
            // @endif

            result.iNumPrimitives = (result.iNumIndices / mesh.primitiveDimension) | 0;
        }
        else
        {
            // @if[CAREFUL]
            if ((result.iNumVertices % mesh.primitiveDimension) !== 0)
            {
                $Logger.warn("Non indexed mesh '" + mesh.name + "' has non-multiple of primitive vertex count.");
                result.bIsValid = false;
                result.bVerticesValid = false;
            }
            // @endif

            result.iNumPrimitives = (result.iNumVertices / mesh.primitiveDimension) | 0;
        }

        return result;
    }

    unbuffer()
    {
        this.isBuffered = false;
        this.buffers = 
        {
            indices: null,
            vertices: null, 
            normals: null, 
            uvs: null,
            colors: null,
            boneIds: null,
            boneWeights: null
        };
    }

    buffer()
    {
        if (this.isBuffered) 
        {
            // @if[CAREFUL]
            if ($Logger.Verbose)
            {
                $Logger.info("Mesh '" + this.name + "' has already been buffered.");
            }
            // @endif
            return;
        }

        let stats = this.stats = this.validate();

        // @if[CAREFUL]
        if (!stats.bIsValid)
        {
            $Logger.error("Cannot buffer mesh '" + this.name + "' due to validation errors.");
            return;
        }
        // @endif

        if (stats.bHasIndices)
        {
            this.buffers.indices = $3D.gl.createBuffer();
        }

        this.buffers.vertices = $3D.gl.createBuffer();

        if (stats.bHasNormals) 
        {
            this.buffers.normals = $3D.gl.createBuffer();
        }

        if (stats.bHasUVs) 
        {
            this.buffers.uvs = $3D.gl.createBuffer();
        }

        if (stats.bHasColors)
        {
            this.buffers.colors = $3D.gl.createBuffer();
        }

        if (stats.bHasBoneIds)
        {
            this.buffers.bondIds = $3D.gl.createBuffer();
        }

        if (stats.bHasBoneWeights)
        {
            this.buffers.boneWeights = $3D.gl.createBuffer();
        }

        // @if [DEVO]
        this.buffers.wireframeIndices = $3D.gl.createBuffer();
        // @endif

        // fill buffers
        if (this.updateBuffer(true))
        {
            // @if[CAREFUL]
            //if ($Logger.VERBOSE)
            {
                $Logger.info(
                    `Mesh ${this.name} has primitive count: ${stats.iNumPrimitives} [ index: ${stats.iNumIndices} vertex: ${stats.iNumVertices} normal: ${stats.iNumNormals} uv: ${stats.iNumUVs} colors: ${stats.iNumColors} boneIds: ${stats.iNumBoneIds} boneWeights: ${stats.iNumBoneWeights} ]`
                );
            }
            // @endif

            this.isBuffered = true;

            this.ready();
        }
    }

    updateBuffer(prevalidated)
    {
        // @if [CAREFUL]
        if (!prevalidated) { this.stats = this.validate(); }
        // @endif
        let stats = this.stats;

        if (stats.bHasIndices)
        {
            $3D.gl.bindBuffer($3D.gl.ELEMENT_ARRAY_BUFFER, this.buffers.indices);
            if (this.geometry.indices.constructor.name !== "Uint16Array") 
            {
                this.geometry.indices = new Uint16Array(this.geometry.indices);
            }
            $3D.gl.bufferData($3D.gl.ELEMENT_ARRAY_BUFFER, this.geometry.indices, this.bufferMode);
        }

        $3D.gl.bindBuffer($3D.gl.ARRAY_BUFFER, this.buffers.vertices);
        if (this.geometry.vertices.constructor.name !== "Float32Array") 
        {
            this.geometry.vertices = new Float32Array(this.geometry.vertices);
        }
        $3D.gl.bufferData($3D.gl.ARRAY_BUFFER, this.geometry.vertices, this.bufferMode);

        if (stats.bHasNormals) 
        {
            $3D.gl.bindBuffer($3D.gl.ARRAY_BUFFER, this.buffers.normals);
            if (this.geometry.normals.constructor.name !== "Float32Array") 
            {
                this.geometry.normals = new Float32Array(this.geometry.normals);
            }
            $3D.gl.bufferData($3D.gl.ARRAY_BUFFER, this.geometry.normals, this.bufferMode);
        }

        if (stats.bHasUVs) 
        {
            $3D.gl.bindBuffer($3D.gl.ARRAY_BUFFER, this.buffers.uvs);
            if (this.geometry.uvs.constructor.name !== "Float32Array") 
            {
                this.geometry.uvs = new Float32Array(this.geometry.uvs);
            }
            $3D.gl.bufferData($3D.gl.ARRAY_BUFFER, this.geometry.uvs, this.bufferMode);
        }

        if (stats.bHasColors) 
        {
            $3D.gl.bindBuffer($3D.gl.ARRAY_BUFFER, this.buffers.colors);
            if (this.geometry.colors.constructor.name !== "Uint8Array") 
            {
                this.geometry.colors = new Uint8Array(this.geometry.colors);
            }
            $3D.gl.bufferData($3D.gl.ARRAY_BUFFER, this.geometry.colors, this.bufferMode);
        }

        if (stats.bHasBoneIds) 
        {
            $3D.gl.bindBuffer($3D.gl.ARRAY_BUFFER, this.buffers.boneIds);
            if (this.geometry.boneIds.constructor.name !== "Uint8Array") 
            {
                this.geometry.boneIds = new Uint8Array(this.geometry.boneIds);
            }
            $3D.gl.bufferData($3D.gl.ARRAY_BUFFER, this.geometry.boneIds, this.bufferMode);
        }

        if (stats.bHasBoneWeights) 
        {
            $3D.gl.bindBuffer($3D.gl.ARRAY_BUFFER, this.buffers.boneWeights);
            if (this.geometry.boneWeights.constructor.name !== "Float32Array") 
            {
                this.geometry.boneWeights = new Float32Array(this.geometry.boneWeights);
            }
            $3D.gl.bufferData($3D.gl.ARRAY_BUFFER, this.geometry.boneWeights, this.bufferMode);
        }

        // @if[DEVO]
        if (this.primitive === $3D.gl.TRIANGLES)
        {
            this.geometry.wireframeIndices = [];
            if (stats.bHasIndices) 
            {
                for (let ii = 0; ii < this.indexCount; ii += 3)
                {
                    let vi0 = this.geometry.indices[ii];
                    let vi1 = this.geometry.indices[ii + 1];
                    let vi2 = this.geometry.indices[ii + 2];
                    this.geometry.wireframeIndices.push(vi0, vi1);
                    this.geometry.wireframeIndices.push(vi1, vi2);
                    this.geometry.wireframeIndices.push(vi2, vi0);
                }
            }
            else 
            {
                for (let vi = 0; vi < stats.iNumVertices; vi += 3)
                {
                    this.geometry.wireframeIndices.push(vi, vi+1);
                    this.geometry.wireframeIndices.push(vi+1, vi+2);
                    this.geometry.wireframeIndices.push(vi+2, vi);
                }
            }
            $3D.gl.bindBuffer($3D.gl.ELEMENT_ARRAY_BUFFER, this.buffers.wireframeIndices);
            $3D.gl.bufferData($3D.gl.ELEMENT_ARRAY_BUFFER,
                new Uint16Array(this.geometry.wireframeIndices),
                this.bufferMode);

        }
        // @endif

        $3D.gl.flush();
        return true;
    }

    draw(worldMatrix, shader, optTexture)
    {
        let mesh = this;
        let stats = mesh.stats;

        // @if[CAREFUL]
        if (!mesh.isBuffered) 
        {
            $Logger.warn("DrawMesh: Mesh is not buffered.");
            return;
        }
        if (!shader.isCompiled) 
        {
            $Logger.warn("DrawMesh: Shader is not compiled.");
            return;
        }
        if (optTexture && !optTexture.isBuffered) 
        {
            $Logger.warn("DrawMesh: Texture is not buffered.");
            return;
        }
        // @endif

        // TODO: blend options

        // texture
        let textureId = 0;
        if (optTexture && $3D.activeTexture !== optTexture)
        {
            if ($3D.activeTexture) 
            {
                $3D.activeTexture.unbind();
            }

            textureId = optTexture.bind();
            $3D.activeTexture = optTexture;
        }

        // shader
        if ($3D.activeShader !== shader) 
        {
            if ($3D.activeShader) 
            {
                $3D.activeShader.unbind();
            }

            $3D.activeShader = shader;
        }

        shader.uniforms.perspectiveMatrix.value = $3D.preferredPMatrix; // $3D.perspectiveMatrix;
        shader.uniforms.cameraViewMatrix.value = $3D.cameraViewMatrix;
        shader.uniforms.worldMatrix.value = worldMatrix;

        if (shader.uniforms.texture)
        {
            shader.uniforms.texture.value = textureId;
        }

        shader.bind();

        $3D.gl.bindBuffer($3D.gl.ARRAY_BUFFER, mesh.buffers.vertices);
        $3D.gl.vertexAttribPointer(
            shader.attribs.vertex.location, 
            mesh.vertexDimension, 
            mesh.vertexFormat, 
            false, 0, 0);

        if (shader.attribs.normal && shader.attribs.normal.location > -1)
        {
            if (stats.bHasNormals)
            {
                $3D.gl.bindBuffer($3D.gl.ARRAY_BUFFER, mesh.buffers.normals);
                $3D.gl.vertexAttribPointer(
                    shader.attribs.normal.location, 
                    mesh.normalDimension, 
                    mesh.normalFormat, 
                    false, 0, 0);
            }
            else
            {
                // @if [CAREFUL]
                debugger;
                // @endif
                $3D.gl.vertexAttrib3f(shader.attribs.normal.location, 0.0, 1.0, 0.0);
            }
        }

        if (shader.attribs.uv && shader.attribs.uv.location > -1) 
        {
            if (stats.bHasUVs)
            {
                $3D.gl.bindBuffer($3D.gl.ARRAY_BUFFER, mesh.buffers.uvs);
                $3D.gl.vertexAttribPointer(
                    shader.attribs.uv.location, 
                    mesh.uvDimension, 
                    mesh.uvFormat, 
                    false, 0, 0);
            }
            else
            {
                // @if [CAREFUL]
                debugger;
                // @endif
                $3D.gl.vertexAttrib2f(shader.attribs.uv.location, 0.5, 0.5);
            }
        }

        if (shader.attribs.color && shader.attribs.color.location > -1) 
        {
            if (stats.bHasColors)
            {
                $3D.gl.bindBuffer($3D.gl.ARRAY_BUFFER, mesh.buffers.colors);
                $3D.gl.vertexAttribPointer(
                    shader.attribs.color.location, 
                    mesh.colorDimension, 
                    mesh.colorFormat, 
                    false, 0, 0);
            }
            else
            {
                // @if [CAREFUL]
                debugger;
                // @endif
            }
        }

        if (shader.attribs.boneId && shader.attribs.boneId.location > -1)
        {
            if (stats.bHasBoneIds)
            {
                $3D.gl.bindBuffer($3D.gl.ARRAY_BUFFER, mesh.buffers.boneIds);
                $3D.gl.vertexAttribPointer(
                    shader.attribs.boneId.location, 
                    mesh.boneDimension, 
                    mesh.boneIdFormat, 
                    false, 0, 0);
            }
            else
            {
                // @if [CAREFUL]
                debugger;
                // @endif
            }
        }

        if (shader.attribs.boneWeight && shader.attribs.boneWeight.location > -1)
        {
            if (stats.bHasBoneIds)
            {
                $3D.gl.bindBuffer($3D.gl.ARRAY_BUFFER, mesh.buffers.boneIds);
                $3D.gl.vertexAttribPointer(
                    shader.attribs.boneWeight.location, 
                    mesh.boneDimension, 
                    mesh.boneWeightFormat, 
                    false, 0, 0);
            }
            else
            {
                // @if [CAREFUL]
                debugger;
                // @endif
            }
        }

        // @if[DEVO]
        if (!mesh.wireframe) 
        // @endif
        {
            if (stats.bHasIndices) 
            {
                $3D.gl.bindBuffer($3D.gl.ELEMENT_ARRAY_BUFFER, mesh.buffers.indices);
                $3D.gl.drawElements(mesh.primitive, stats.iNumIndices, mesh.indexFormat, 0);
            }
            else
            {
                $3D.gl.drawArrays(mesh.primitive, 0, stats.iNumVertices);
            }
        }

        // @if[DEVO]
        if (mesh.wireframe)
        {
            $3D.gl.drawArrays($3D.gl.POINTS, 0, stats.iNumVertices);
            $3D.gl.bindBuffer($3D.gl.ELEMENT_ARRAY_BUFFER, mesh.buffers.wireframeIndices);
            $3D.gl.drawElements($3D.gl.LINES, mesh.geometry.wireframeIndices.length, mesh.indexFormat, 0);

        }
        // @endif
    }
}

// @end
