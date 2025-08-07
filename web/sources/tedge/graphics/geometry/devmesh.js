// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:DevMesh
// after:(Mesh)
// include:(v3new)
// include:(v3setXYZ)
// include:(v3eqCross)
// include:(v3norm)
// include:(v3sub)
// include:(v3eqSub)
// include:($Logger,$3D)
// }

class DevMesh extends Mesh
{
    /*
        ::Tedge2 Web Mesh Format::
        ==========================
        TDGE | prefix
        VVVV | V is version number (default 0)
        ZZZZ | Z file size
        CHKS | checksum
        -----|---------------
        HHHH | TOC header length (including these bytes)
        -----|---------------
        MMMM | sec len mesh metadata
        JJJJ | sec len strings
        IIII | sec len indices
        VVVV | sec len vertices
        NNNN | sec len attrib normals
        UUUU | sec len attrib uvs
        CCCC | sec len attrib colors
        BBBB | sec len bone indices
        WWWW | sec len bone weights
        AAAA | sec len animations
        XXXX | 0 padding to 64 bit aligned
        ---------------------
        section mesh metadata
        ---------------------
        P    | primitive dimension
        V    | vertex dimension
        N    | normal dimension
        U    | uv dimension
        C    | color dimension
        B    | bone dimension
        XX   | padding
        ---------------------
        section strings
        ---------------------
        SSSS | num strings
        ZZZZZZZZ | null terminated strings
        XXXX | 0 padding to 64 bit aligned
        ---------------------
        section indices
        ---------------------
        IIII | num indices
        ZZ ZZ ZZ ZZ | uint short index values
        XXXX | 0 padding to 64 bit aligned


    */
    exporter()
    {
        let stats = this.validate();

        // @define:SZ_UINT   [4]
        // @define:SZ_FLOAT  [4]
        // @define:SZ_USHORT [2]
        // @define:SZ_UBYTE  [1]
        // @define:EMPTY     [0]

        function align(x) 
        { 
            return 4 * Math.ceil(x/4); 
        }
        function pack(num, sz, dim) 
        {
            return (num > 0) ? align(SZ_UINT + num * sz * dim) : 0;
        }

        // @define:TDGE [0x54444745]
        // @define:VERSION1 [0x00000001]
        // @define:CHECKSUM_PATTERN [0x4455434B]

        // @define:PREFIX_INDEX [0]
        // @define:VERSION_INDEX [4]
        // @define:FILE_SIZE_INDEX [8]
        // @define:CHECKSUM_INDEX [12]
        // @define:HEADER_LEN_INDEX [16]
        // @define:NUM_HEADER_FIELDS [11]
        // @define:METADATA_LEN_INDEX [20]
        // @define:NUM_METADATA_FIELDS [6]
        // @define:STRINGS_LEN_INDEX [24]
        // @define:INDICES_LEN_INDEX [28]
        // @define:VERTICES_LEN_INDEX [32]
        // @define:NORMALS_LEN_INDEX [36]
        // @define:UVS_LEN_INDEX [40]
        // @define:COLORS_LEN_INDEX [44]
        // @define:BONE_IDS_LEN_INDEX [48]
        // @define:BONE_WEIGHTS_LEN_INDEX [52]
        // @define:ANIM_DATA_LEN_INDEX [56]

        const toc = {};
        toc.header    = align(NUM_HEADER_FIELDS * SZ_UINT);
        toc.metadata  = align(NUM_METADATA_FIELDS * SZ_UBYTE);
        toc.strings   = align(EMPTY);
        toc.indices   = pack(stats.iNumIndices, SZ_USHORT, 1);
        toc.vertices  = pack(stats.iNumVertices, SZ_FLOAT, mesh.vertexDimension);
        toc.normals   = pack(stats.iNumNormals, SZ_FLOAT, mesh.normalDimension);
        toc.uvs       = pack(stats.iNumUVs, SZ_FLOAT, mesh.uvDimension);
        toc.colors    = pack(stats.iNumColors, SZ_UBYTE, mesh.colorDimension);
        toc.boneIds   = pack(stats.iNumBoneIds, SZ_UBYTE, mesh.boneDimension);
        toc.boneWeights = pack(stats.iNumBoneWeights, SZ_FLOAT, mesh.boneDimension);
        toc.animData  = align(EMPTY);

        const filesize = HEADER_LEN_INDEX + 
            toc.header + toc.metadata + toc.strings +
            toc.indices + toc.vertices + toc.normals + toc.uvs + toc.colors +
            toc.boneIds + toc.boneWeights + toc.animData;

        const data = new ArrayBuffer(filesize);
        const view = new DataView(data);

        // write preheader
        view.setUint32(PREFIX_INDEX, TDGE);
        view.setUint32(VERSION_INDEX, VERSION1);
        view.setUint32(FILE_SIZE_INDEX, filesize);

        // write header
        view.setUint32(HEADER_LEN_INDEX, toc.header);
        view.setUint32(METADATA_LEN_INDEX, toc.metadata);
        view.setUint32(STRINGS_LEN_INDEX, toc.strings);
        view.setUint32(INDICES_LEN_INDEX, toc.indices);
        view.setUint32(VERTICES_LEN_INDEX, toc.vertices);
        view.setUint32(NORMALS_LEN_INDEX, toc.normals);
        view.setUint32(UVS_LEN_INDEX, toc.uvs);
        view.setUint32(COLORS_LEN_INDEX, toc.colors);
        view.setUint32(BONE_IDS_LEN_INDEX, toc.boneIds);
        view.setUint32(BONE_WEIGHTS_LEN_INDEX, toc.boneWeights);
        view.setUint32(ANIM_DATA_LEN_INDEX, toc.animData);

        let seek;
        let chapterSeek = HEADER_LEN_INDEX + toc.header;

        // write metadata
        {
            seek = chapterSeek;
            view.setUint8(mesh.primitiveDimension, seek++);
            view.setUint8(mesh.vertexDimension, seek++);
            view.setUint8(mesh.normalDimension, seek++);
            view.setUint8(mesh.uvDimension, seek++);
            view.setUint8(mesh.colorDimension, seek++);
            view.setUint8(mesh.boneDimension, seek++);
            chapterSeek += toc.metadata;
        }

        // write strings
        {
        }

        // write indices
        if (toc.indices > 0)
        {
            seek = chapterSeek;
            view.setUint32(stats.iNumIndices, seek); seek += 4;
            for (let ii = 0; ii < stats.iNumIndices; ii++) {
                view.setUint16(mesh.geometry.indices[ii], seek); seek += 2;
            }
            chapterSeek += toc.indices;
        }

        // write vertices
        if (toc.vertices > 0)
        {
            seek = chapterSeek;
            view.setUint32(stats.iNumVertices, seek); seek += 4;
            const count = stats.iNumVertices * mesh.vertexDimension;
            for (let vi = 0; vi < count; vi++) {
                view.setFloat32(mesh.geometry.vertices[vi], seek); seek += 4;
            }
            chapterSeek += toc.vertices;
        }

        // write normals
        if (toc.normals > 0)
        {
            seek = chapterSeek;
            view.setUint32(stats.iNumNormals, seek); seek += 4;
            const count = stats.iNumNormals * mesh.normalDimension;
            for (let ni = 0; ni < count; ni++) {
                view.setFloat32(mesh.geometry.normals[ni], seek); seek += 4;
            }
            chapterSeek += toc.normals;
        }

        // write uvs
        if (toc.uvs > 0)
        {
            seek = chapterSeek;
            view.setUint32(stats.iNumUVs, seek); seek += 4;
            const count = stats.iNumUVs * mesh.uvDimension;
            for (let ui = 0; ui < count; ui++) {
                view.setFloat32(mesh.geometry.uvs[ui], seek); seek += 4;
            }
            chapterSeek += toc.uvs;
        }

        // write colors
        if (toc.colors > 0)
        {
            seek = chapterSeek;
            view.setUint32(stats.iNumColors, seek); seek += 4;
            const count = stats.iNumColors * mesh.colorDimension;
            for (let ci = 0; ci < count; ci++) {
                view.setUint8(mesh.geometry.colors[ci], seek); seek += 1;
            }
            chapterSeek += toc.colors;
        }

        // write boneIds
        if (toc.boneIds > 0)
        {
            seek = chapterSeek;
            view.setUint32(stats.iNumBoneIds, seek); seek += 4;
            const count = stats.iNumboneIds * mesh.Dimension;
            for (let bi = 0; bi < count; bi++) {
                view.setUint8(mesh.geometry.boneIds[bi], seek); seek += 1;
            }
            chapterSeek += toc.boneIds;
        }

        // write boneWeights
        if (toc.boneWeights > 0)
        {
            seek = chapterSeek;
            view.setUint32(stats.iNumBoneWeights, seek); seek += 4;
            const count = stats.iNumBoneWeights * mesh.Dimension;
            for (let bi = 0; bi < count; bi++) {
                view.setFloat32(mesh.geometry.boneWeights[bi], seek); seek += 4;
            }
            chapterSeek += toc.boneWeights;
        }

        // write anim data
        {
        }

        // calculate checksum
        let sum = 0x00000000 | 0;
        for (let i = 0; i < filesize; i += 4)
        {
            sum = (sum ^ view.getUint32(i)) | 0;
        }
        sum = sum ^ CHECKSUM_PATTERN;
        view.setUint32(CHECKSUM_INDEX, sum);

        return data;
    }

    deindex()
    {
        // @if[CAREFUL]
        if (!(this.geometry.vertices && this.geometry.vertices.length >0))
        {
            $Logger.warn("deindex: No vertices for mesh.");
            return;
        }
        // @endif

        if (this.geometry.indices && this.geometry.indices.length > 0)
        {
            let fullGeometry = 
            {
                vertices: [], 
                normals: [], 
                uvs: [],
                indices: []
            };

            let hasNormals = (this.geometry.normals && this.geometry.normals.length > 0);
            let hasUVs = (this.geometry.uvs && this.geometry.uvs.length > 0);

            let data = this.geometry.indices;
            let len = data.length;
            for (let i = 0; i < len; i++)
            {
                let index = data[i];
                for (let v = 0; v < this.vertexDimension; v++)
                {
                    fullGeometry.vertices.push(this.geometry.vertices[index * this.vertexDimension + v]);
                }
                if (hasNormals)
                {
                    for (let n = 0; n < this.normalDimension; n++)
                    {
                        fullGeometry.normals.push(this.geometry.normals[index * this.normalDimension + n]);
                    }
                }
                if (hasUVs)
                {
                    for (let uv = 0; uv < this.uvDimension; uv++)
                    {
                        fullGeometry.uvs.push(this.geometry.uvs[index * this.uvDimension + uv]);
                    }
                }
            }

            this.geometry = fullGeometry;
            this.unbuffer();
        }
        else
        {
            // @if[CAREFUL]
            if ($Logger.VERBOSE)
            {
                $Logger.info("deindex: Mesh is not indexed.");
            }
            // @endif
        }
    }

    computeFlatNormals()
    {
        // @if[CAREFUL]
        if (this.geometry.indices && this.geometry.indices.length > 0)
        {
            $Logger.error("computeFlatNormals does not support indexed geometry.")
            return;
        }
        if (this.primitive !== $3D.gl.TRIANGLES)
        {
            $Logger.error("computeFlatNormals: primitive must be $3D.gl.TRIANGLES.");
            return;
        }
        if (!(this.geometry.vertices && this.geometry.vertices.length > 0))
        {
            $Logger.error("computeFlatNormals: missing vertices");
            return
        }
        if (this.vertexDimension !== 3)
        {
            $Logger.error("computeFlatNormals: vertex dimension of 3 required.");
            return;
        }
        if (!(this.geometry.vertices.length % 9 === 0))
        {
            $Logger.error("computeFlatNormals: vertex length does not match vertex dimension and primitive type.");
            return
        }

        // @endif

        this.geometry.normals = [];
        let normal = v3new();

        let v1 = v3new();
        let v2 = v3new();
        let v3 = v3new();

        let data = this.geometry.vertices;
        let len = data.length;
        for (let v = 0; v < len; v += 9)
        {
            v3setXYZ(v1, data[v+0], data[v+1], data[v+2]);
            v3setXYZ(v2, data[v+3], data[v+4], data[v+5]);
            v3setXYZ(v3, data[v+6], data[v+7], data[v+8]);
            v3sub(v2, v1);
            v3sub(v3, v1);
            v3eqCross(normal, v2, v3);
            v3norm(normal);
            this.geometry.normals.push(normal[0], normal[1], normal[2]);
            this.geometry.normals.push(normal[0], normal[1], normal[2]);
            this.geometry.normals.push(normal[0], normal[1], normal[2]);
        }

        return;
    }

    computeSmoothNormals()
    {
        // @if[CAREFUL]
        if (!(this.geometry.indices && this.geometry.indices.length > 0))
        {
            $Logger.error("computeSmoothNormals does not support un-indexed geometry.")
            return;
        }
        if (this.vertexDimension !== 3)
        {
            $Logger.error("computeSmoothNormals: vertex dimension of 3 required.");
            return;
        }
        if (this.primitive !== $3D.gl.TRIANGLES)
        {
            $Logger.error("computeSmoothNormals: primitive must be $3D.gl.TRIANGLES.");
            return;
        }
        // @endif

        let vnbuf = [];

        let normal = v3new();
        let v1 = v3new(); let v2 = v3new(); let v3 = v3new();

        let data = this.geometry.indices;
        let data_v = this.geometry.vertices;
        let len = data.length;
        for (let f = 0; f < len; f += 3)
        {
            let i1 = data[f];   let i1_3 = 3 * i1;
            let i2 = data[f+1]; let i2_3 = 3 * i2;
            let i3 = data[f+2]; let i3_3 = 3 * i3;
            v3setXYZ(v1, data_v[i1_3], data_v[i1_3 + 1], data_v[i1_3 + 2]);
            v3setXYZ(v2, data_v[i2_3], data_v[i2_3 + 1], data_v[i2_3 + 2]);
            v3setXYZ(v3, data_v[i3_3], data_v[i3_3 + 1], data_v[i3_3 + 2]);
            v3eqSub(v2, v2, v1);
            v3eqSub(v3, v3, v1);
            v3eqCross(normal, v2, v3);
            v3norm(normal);
            let r;
            r = vnbuf[i1] || [0.0, 0.0, 0.0, 0];
            r[0] += normal[0]; r[1] += normal[1]; r[2] += normal[2]; r[3]++;
            vnbuf[i1] = r;
            r = vnbuf[i2] || [0.0, 0.0, 0.0, 0];
            r[0] += normal[0]; r[1] += normal[1]; r[2] += normal[2]; r[3]++;
            vnbuf[i2] = r;
            r = vnbuf[i3] || [0.0, 0.0, 0.0, 0];
            r[0] += normal[0]; r[1] += normal[1]; r[2] += normal[2]; r[3]++;
            vnbuf[i3] = r;
        }

        this.geometry.normals = [];

        len = this.geometry.vertices.length / 3;
        for (let v = 0; v < len; v++)
        {
            let normalRecord = vnbuf[v] || [0.0, 0.0, 0.0, 1];
            let scale = 1.0 / normalRecord[3];
            this.geometry.normals.push(scale * normalRecord[0], scale * normalRecord[1], scale * normalRecord[2]);
        }

        return;
    }
}

// @end
