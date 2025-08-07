// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:MeshLoader
// after:()
// include:($Logger,$Cache,Mesh)
// include:(v3new)
// include:(v3setXYZ)
// include:(v3eqTransformM4)
// }

class MeshLoader
{
    static create(url, optParams)
    {
        let params = optParams || {};

        let mesh;
        let cacheKey = params.cacheKey || url;

        if (!params.nocache)
        {
            mesh = $Cache.fetch("mesh", cacheKey);
            if (mesh) 
            {
                return mesh;
            }
        }

        mesh = MeshLoader._load(url, params.transform);

        if (!params.nocache)
        {
            return $Cache.place("mesh", cacheKey, mesh);
        }
        else
        {
            return mesh;
        }
    }

    // @private
    static _load(url, optTransform)
    {
        let mesh = new Mesh(url, DEFAULT);

        // @if[DEVO]
        if ($Logger.VERBOSE)
        {
            $Logger.log("Loading mesh " + mesh.name);
        }
        // @endif

        MeshLoader._fetch(mesh, url, optTransform);

        return mesh;
    }

    // @private
    static _fetch(mesh, url, optTransform)
    {
        fetch(url, {method: "GET"}).then(MeshLoader._postFetch.bind(this, mesh, url, optTransform))
    }

    // @private
    static _postFetch(mesh, url, optTransform, response)
    {
        if (!response.ok)
        {
            $Logger.error("Failed to download mesh " + url);
        }
        else
        {
            response.text().then(MeshLoader._parse.bind(this, mesh, optTransform));
        }
    }

    // @private
    static _parseBinary(mesh, optTransform, arrayBuffer)
    {
        const view = new DataView(arrayBuffer);
        const toc = {};

        // @define:TDGE [0x54444745]
        // @define:VERSION1 [0x00000001]

        // @define:PREFIX_INDEX [0]
        // @define:VERSION_INDEX [4]
        // @define:FILE_SIZE_INDEX [8]
        // @define:CHECKSUM_INDEX [12]
        // @define:HEADER_LEN_INDEX [16]
        // @define:METADATA_LEN_INDEX [20]
        // @define:STRINGS_LEN_INDEX [24]
        // @define:INDICES_LEN_INDEX [28]
        // @define:VERTICES_LEN_INDEX [32]
        // @define:NORMALS_LEN_INDEX [36]
        // @define:UVS_LEN_INDEX [40]
        // @define:COLORS_LEN_INDEX [44]
        // @define:BONE_IDS_LEN_INDEX [48]
        // @define:BONE_WEIGHTS_LEN_INDEX [52]
        // @define:ANIM_DATA_LEN_INDEX [56]

        // @if [CAREFUL]
        if (view.getUint32(PREFIX_INDEX) !== TDGE 
            || view.getUint32(VERSION_INDEX) !== VERSION1) 
        {
            $Logger.error("Invalid model file.");
            debugger;
            return;
        }
        // @endif
        const size = view.getUint32(FILE_SIZE_INDEX);
        // @if [CAREFUL]
        const checksum = view.getUint32(CHECKSUM_INDEX);
        // @endif

        toc.header = view.getUint32(HEADER_LEN_INDEX);
        toc.metadata = view.getUint32(METADATA_LEN_INDEX);    
        toc.strings = view.getUint32(STRINGS_LEN_INDEX);
        toc.indices = view.getUint32(INDICES_LEN_INDEX);
        toc.vertices = view.getUint32(VERTICES_LEN_INDEX);
        toc.normals = view.getUint32(NORMALS_LEN_INDEX);
        toc.uvs = view.getUint32(UVS_LEN_INDEX);
        toc.colors = view.getUint32(COLORS_LEN_INDEX);
        toc.boneIds = view.getUint32(BONE_IDS_LEN_INDEX);
        toc.boneWeights = view.getUint32(BONE_WEIGHTS_LEN_INDEX);
        toc.animData = view.getUint32(ANIM_DATA_LEN_INDEX);

        let seek, endSeek;
        let chapterSeek = HEADER_LEN_INDEX + toc.header;

        // parse metadata section
        if (toc.metadata > 0) 
        {
            seek = chapterSeek;
            mesh.primitiveDimension = view.getUint8(seek++);
            mesh.vertexDimension = view.getUint8(seek++);
            mesh.normalDimension = view.getUint8(seek++);
            mesh.uvDimension = view.getUint8(seek++);
            mesh.colorDimension = view.getUint8(seek++);
            mesh.boneDimension = view.getUint8(seek++);
            chapterSeek += toc.metadata;
        }

        // parse strings section
        let numStrings = 0;
        let labels = [];
        if (toc.strings > 0)
        {
            seek = chapterSeek; endSeek = chapterSeek + toc.strings;
            numStrings = view.getUint32(seek); seek += 4;
            let stringIndex = 0;
            let curString = "";
            while (stringIndex < numStrings && seek < endSeek)
            {
                const nextByte = view.getUint8(seek++);
                if (nextByte === 0x00) {
                    labels.push(curString);
                    stringIndex++;
                } else {
                    curString += String.fromCharCode(nextByte);
                }
            }
            // @if [CAREFUL]
            if (stringIndex < numStrings) 
            {
                $Logger.info("Warning! Malformed file is missing data!");
                debugger;
            }
            // @endif
            chapterSeek += toc.strings;
        }

        // parse indices section
        if (toc.indices > 0)
        {
            seek = chapterSeek;
            const numIndices = view.getUint32(seek); seek += 4;
            const dataLen = numIndices * 2;
            const indices = new Uint16Array(arrayBuffer, seek, dataLen);
            mesh.geometry.indices = indices;
            chapterSeek += toc.indices;
        }

        // parse vertices section
        if (toc.vertices > 0)
        {
            seek = chapterSeek;
            const numVertices = view.getUint32(seek); seek += 4;
            const dataLen = numVertices * 4 * mesh.vertexDimension;
            const vertices = new Float32Array(arrayBuffer, seek, dataLen);
            mesh.geometry.vertices = vertices;
            chapterSeek += toc.vertices;
        }

        // parse normals section
        if (toc.normals > 0)
        {
            seek = chapterSeek;
            const numNormals = view.getUint32(seek); seek += 4;
            const dataLen = numNormals * 4 * mesh.normalDimension;
            const normals = new Float32Array(arrayBuffer, seek, dataLen);
            mesh.geometry.normals = normals;
            chapterSeek += toc.normals;
        }

        // parse uv section
        if (toc.uvs > 0)
        {
            seek = chapterSeek;
            const numUVs = view.getUint32(seek); seek += 4;
            const dataLen = numUVs * 4 * mesh.uvDimension
            const uvs = new Float32Array(arrayBuffer, seek, dataLen);
            mesh.geometry.uvs = uvs;
            chapterSeek += toc.uvs;
        }

        // parse color section
        if (toc.colors > 0)
        {
            seek = chapterSeek;
            const numColors = view.getUint32(seek); seek += 4;
            const dataLen = numColors * 1 * mesh.colorDimension;
            const colors = new Uint8Array(arrayBuffer, seek, dataLen);
            mesh.geometry.colors = colors;
            chapterSeek += toc.colors;
        }

        // parse boneId section
        if (toc.boneIds > 0)
        {
            seek = chapterSeek;
            const numBoneIds = view.getUint32(seek); seek += 4;
            const dataLen = numBoneIds * 1 * mesh.boneDimension;
            const boneIds = new Uint8Array(arrayBuffer, seek, dataLen);
            mesh.geometry.boneIds = boneIds;
            chapterSeek += toc.boneIds;
        }

        // parse boneWeight section
        if (toc.boneWeights > 0)
        {
            seek = chapterSeek;
            const numBoneWeights = view.getUint32(seek); seek += 4;
            const dataLen = numBoneWeights * 4 * mesh.boneDimension;
            const boneWeights = new Float32Array(arrayBuffer, seek, dataLen);
            mesh.geometry.boneWeights = boneWeights;
            chapterSeek += toc.boneWeights;
        }

        mesh.buffer();
    }

    // @private
    static _parse(mesh, optTransform, text)
    {
        let lines = text.split("\n");
        for (let idx = 0; idx < lines.length; idx++) 
        {
            let line = lines[idx];
            
            if (line.length === 0) continue;
            if (line.charAt(0) === '#') continue;
            let elements = line.split(/\s+/);
            if (elements.length === 0) continue;

            let command = elements[0];

            if (command === "mtllib") {}
            else if (command === "o") {}
            else if (command === "v")
            {
                // vertex
                for (let v = 1; v < elements.length; v++) 
                {
                    let vx = parseFloat(elements[v]);
                    if (!isNaN(vx))
                    {
                        mesh.geometry.vertices.push(vx);
                    }
                }
            }
            else if (command === "vt")
            {
                // uv
                for (let v = 1; v < elements.length; v++)
                {
                    let uv = parseFloat(elements[v]);
                    if (!isNaN(uv))
                    {
                        mesh.geometry.uvs.push(uv);
                    }
                }
            }
            else if (command === "vn")
            {
                // normal
                for (let v = 1; v < elements.length; v++)
                {
                    let norm = parseFloat(elements[v]);
                    if (!isNaN(norm))
                    {
                        mesh.geometry.normals.push(norm);
                    }
                }
            }
            else if (command === "g") {}
            else if (command === "usemtl") {}
            else if (command === "s") {}
            else if (command === "f")
            {
                // (triangle) face
                for (let f = 1; f < elements.length; f++) 
                {
                    let fi = parseInt(elements[f]);
                    if (!isNaN(fi))
                    {
                        // convert 1-indexing to 0-indexing
                        mesh.geometry.indices.push(fi - 1);
                    }
                }
            }
        }

        if (optTransform)
        {
            let transformed = [];
            let vertex = v3new();
            let vertices = mesh.geometry.vertices;
            for (let i = 0; i < vertices.length - 2; i += 3)
            {
                v3setXYZ(vertex, vertices[i], vertices[i+1], vertices[i+2]);
                v3eqTransformM4(vertex, vertex, optTransform);
                transformed.push(vertex[0], vertex[1], vertex[2]);
            }
            mesh.geometry.vertices = transformed;
        }

        // @if[CAREFUL]
        if ($Logger.VERBOSE)
        {
            $Logger.info(`OBJ parsed with ${mesh.geometry.vertices.length} vertices and ${mesh.geometry.indices.length} indices.`);
        }
        // @endif

        mesh.buffer();
    }
}

// @end
