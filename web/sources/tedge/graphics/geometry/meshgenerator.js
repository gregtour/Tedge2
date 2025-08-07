// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:MeshGenerator
// after:()
// include:(props)
// include:(DevMesh,MeshPrimitives)
// include:($Logger,$Cache)
// include:(v3new)
// include:(v3newXYZ)
// include:(v3setXYZ)
// include:(v3norm)
// include:(v3eqAdd)
// include:(v3scale)
// }

class MeshGenerator
{
    static create(generator, optParams)
    {
        generator = generator || MeshGenerator.IDENTITY;
        let params = props(optParams, {
            name: generator.name,
            nocache: false,
            nobuffer: false,
            method: MeshGenerator.METHOD_PLANE, // MeshGenerator.METHOD_CYLINDER, MeshGenerator.METHOD_SPHERE
            smoothing: MeshGenerator.SMOOTHING_SMOOTH, // MeshGenerator.SMOOTHING_FLAT, MeshGenerator.SMOOTHING_NONE
            xsteps: MeshGenerator.DEFAULT_XSTEPS,
            zsteps: MeshGenerator.DEFAULT_ZSTEPS,
            subdivisions: MeshGenerator.DEFAULT_SUBDIVISIONS,
            doubleSided: false
        });

        let mesh;

        if (!params.nocache)
        {
            mesh = $Cache.fetch("mesh", params.name);
            if (mesh)
            {
                return mesh;
            }
        }

        mesh = MeshGenerator._generate(generator, params);

        if (!params.nocache)
        {
            return $Cache.place("mesh", mesh.name, mesh);
        }
        else
        {
            return mesh;
        }
    }

    // @private
    static _generate(generator, params)
    {
        let mesh = new DevMesh(params.name, params.bufferMode || DEFAULT);

        // @if[DEVO]
        if ($Logger.VERBOSE)
        {
            $Logger.log("Generating mesh " + mesh.name);
        }
        // @endif
        
        if (params.method === "PLANE")
        {
            MeshGenerator._planarGenerate(mesh, generator, params);
        }
        else if (params.method === "CYLINDER")
        {
            MeshGenerator._cylinderGenerate(mesh, generator, params);
        }
        else if (params.method === "SPHERE")
        {
            MeshGenerator._isoGenerate(mesh, generator, params);
        }
        else
        {
            $Logger.error("Mesh generation method '" + params.method + "' is not supported.");
            return null;
        }

        mesh.isGenerated = true;
        if (!params.nobuffer) 
        {
            mesh.buffer();
        }

        return mesh;
    }

    // @private
    static _add_point(mesh, vertex)
    {
        mesh.geometry.vertices.push(vertex[0]);
        mesh.geometry.vertices.push(vertex[1]);
        mesh.geometry.vertices.push(vertex[2]);
    }

    // @private
    static _add_uv(mesh, uv)
    {
        mesh.geometry.uvs.push(uv[0]);
        mesh.geometry.uvs.push(uv[1]);
    }

    // @private
    static _range_index(x, z, xn)
    {
        return z * xn + (x % xn);
    }

    // @private
    static _end_index(xn, zn, i)
    {
        return xn * zn + i;
    }

    // @private
    static _add_triangle(mesh, index1, index2, index3)
    {
        mesh.geometry.indices.push(index1);
        mesh.geometry.indices.push(index2);
        mesh.geometry.indices.push(index3);
    }

    // @private
    static _planarGenerate(mesh, generator, params)
    {
        let add_point = MeshGenerator._add_point.bind(mesh);
        let add_uv = MeshGenerator._add_uv.bind(mesh);
        let add_tri = MeshGenerator._add_triangle.bind(mesh);
        let range_index = MeshGenerator._range_index;

        const xsteps = params.xsteps;
        const zsteps = params.zsteps;

        let xstepsp1 = xsteps + 1;
        let zstepsp1 = zsteps + 1;
        // let xstepsm1 = xsteps - 1;
        // let zstepsm1 = zsteps - 1;
        for (let z = 0; z < zstepsp1; z++)
        {
            for (let x = 0; x < xstepsp1; x++)
            {
                let vertex = [x, 0.0, z];
                let uv = [x/xsteps, 1.0 - z/zsteps];
                generator(vertex, uv, x, z);
                add_point(mesh, vertex);
                add_uv(mesh, uv)
            }
        }

        for (let z = 0; z < zsteps; z++)
        {
            for (let x = 0; x < xsteps; x++)
            {
                let p1 = range_index(  x,   z, xstepsp1, zstepsp1);
                let p2 = range_index(x+1,   z, xstepsp1, zstepsp1);
                let p3 = range_index(  x, z+1, xstepsp1, zstepsp1);
                let p4 = range_index(x+1, z+1, xstepsp1, zstepsp1);
                add_tri(mesh, p2, p1, p3);
                add_tri(mesh, p2, p3, p4);
                if (params.doubleSided)
                {
                    add_tri(mesh, p2, p3, p1);
                    add_tri(mesh, p2, p4, p3);
                }
            }
        }

        if (params.smoothing === MeshGenerator.SMOOTHING_SMOOTH)
        {
            mesh.computeSmoothNormals();
        }
        else if (params.smoothing === MeshGenerator.SMOOTHING_FLAT)
        {
            mesh.deindex();
            mesh.computeFlatNormals();
        }

        return mesh;
    }

    // @private
    static _cylinderGenerate(mesh, generator, params)
    {
        let add_point = MeshGenerator._add_point.bind(mesh);
        let add_uv = MeshGenerator._add_uv.bind(mesh);
        let add_tri = MeshGenerator._add_triangle.bind(mesh);
        let range_index = MeshGenerator._range_index;
        let end_index = MeshGenerator._end_index;

        const xsteps = params.xsteps;
        const ysteps = params.zsteps;

        let ystepsp1 = ysteps + 1;
        let xstepsp1 = xsteps + 1;
        for (let y = 0; y < ystepsp1; y++)
        {
            for (let x = 0; x < xstepsp1; x++)
            {
                let theta = ((x + 0.5)/xsteps) * 2.0 * Math.PI;
                let sin_theta = Math.sin(theta);
                let cos_theta = Math.cos(theta);
                let vertex = 
                [
                    //sin_theta - cos_theta,
                    sin_theta,
                    y/ysteps,
                    //cos_theta + sin_theta
                    cos_theta
                ];
                let uv = [x/xsteps, y/ystepsp1];
                generator(vertex, uv, theta, y/ysteps);
                add_point(mesh, vertex);
                add_uv(mesh, uv);
            }
        }

        if (!params.uncapped)
        {
            let bottom_vertex = [0.0, 0.0, 0.0];
            let bottom_uv = [0.5, 1.0];
            generator(bottom_vertex, bottom_uv, NaN, 0.0);
            add_point(mesh, bottom_vertex);
            add_uv(mesh, bottom_uv);
            let top_vertex = [0.0, 1.0, 0.0]
            let top_uv = [0.5, (ysteps + 0.5)/ystepsp1];
            generator(top_vertex, top_uv, NaN, 1.0);
            add_point(mesh, top_vertex);
            add_uv(mesh, top_uv);
        }

        for (let y = 0; y < ysteps; y++)
        {
            for (let x = 0; x < xsteps; x++)
            {
                let p1 = range_index(  x,   y, xstepsp1, ystepsp1);
                let p2 = range_index(x+1,   y, xstepsp1, ystepsp1); // wrapping x (!)
                let p3 = range_index(  x, y+1, xstepsp1, ystepsp1); // upper layer
                let p4 = range_index(x+1, y+1, xstepsp1, ystepsp1); // upper layer, wrapping x (!)

                add_tri(mesh, p1, p2, p3);
                add_tri(mesh, p3, p2, p4);
            }
        }

        if (!params.uncapped)
        {
            let pbot = end_index(xstepsp1, ystepsp1, 0);
            let ptop = end_index(xstepsp1, ystepsp1, 1);
            for (let x = 0; x < xsteps; x++)
            {
                let p1 = range_index(  x, 0, xstepsp1, ystepsp1); // bottom layer
                let p2 = range_index(x+1, 0, xstepsp1, ystepsp1); // bottom layer, wrapping x
                add_tri(mesh, p2, p1, pbot);

                let p3 = range_index(  x, ysteps, xstepsp1, ystepsp1); // top layer
                let p4 = range_index(x+1, ysteps, xstepsp1, ystepsp1); // top layer, wrapping x
                add_tri(mesh, p3, p4, ptop);
            }
        }

        if (params.smoothing === MeshGenerator.SMOOTHING_SMOOTH)
        {
            mesh.computeSmoothNormals();
        }
        else if (params.smoothing === MeshGenerator.SMOOTHING_FLAT)
        {
            mesh.deindex();
            mesh.computeFlatNormals();
        }

        return mesh;
    }

    // @private
    static _isoGenerate(mesh, generator, params)
    {
        let subdivisions = params.subdivisions;

        const MAX_SUBDIVISIONS = 6;
        if (subdivisions > MAX_SUBDIVISIONS)
        {
            $Logger.warn("Too many subdivisions requested!!");
            subdivisions = MAX_SUBDIVISIONS;
        }

        let tempMesh = new DevMesh("TempMesh", DEFAULT);
        
        tempMesh.geometry.vertices = MeshPrimitives.ICOSAHEDRON.data.vertices;
        tempMesh.geometry.indices = MeshPrimitives.ICOSAHEDRON.data.indices;
        tempMesh.deindex();

        // @if[CAREFUL]
        tempMesh.validate();
        // @endif

        while (subdivisions > 0)
        {
            let vertices = tempMesh.geometry.vertices;
            let out = [];
            let len = vertices.length;

            for (let i = 0; i < len; i += 9)
            {
                let v1 = v3newXYZ(vertices[i+0], vertices[i+1], vertices[i+2]);
                let v2 = v3newXYZ(vertices[i+3], vertices[i+4], vertices[i+5]);
                let v3 = v3newXYZ(vertices[i+6], vertices[i+7], vertices[i+8]);

                v3eqAdd($3D.temp.vec3, v1, v2); v3scale($3D.temp.vec3, 0.5);
                v3norm($3D.temp.vec3);
                let v1_2 = v3newXYZ($3D.temp.vec3[0], $3D.temp.vec3[1], $3D.temp.vec3[2]);
                
                v3eqAdd($3D.temp.vec3, v1, v3); v3scale($3D.temp.vec3, 0.5);
                v3norm($3D.temp.vec3);
                let v1_3 = v3newXYZ($3D.temp.vec3[0], $3D.temp.vec3[1], $3D.temp.vec3[2]);
                
                v3eqAdd($3D.temp.vec3, v2, v3); v3scale($3D.temp.vec3, 0.5);
                v3norm($3D.temp.vec3);
                let v2_3 = v3newXYZ($3D.temp.vec3[0], $3D.temp.vec3[1], $3D.temp.vec3[2]);

                out.push(  v1[0],   v1[1],   v1[2]);
                out.push(v1_2[0], v1_2[1], v1_2[2]);
                out.push(v1_3[0], v1_3[1], v1_3[2]);

                out.push(  v2[0],   v2[1],   v2[2]);
                out.push(v2_3[0], v2_3[1], v2_3[2]);
                out.push(v1_2[0], v1_2[1], v1_2[2]);

                out.push(  v3[0],   v3[1],   v3[2]);
                out.push(v1_3[0], v1_3[1], v1_3[2]);
                out.push(v2_3[0], v2_3[1], v2_3[2]);

                out.push(v1_2[0], v1_2[1], v1_2[2]);
                out.push(v2_3[0], v2_3[1], v2_3[2]);
                out.push(v1_3[0], v1_3[1], v1_3[2]);
            }

            tempMesh.geometry.vertices = out;

            subdivisions--;
        }

        if (params.smoothing === MeshGenerator.SMOOTHING_SMOOTH)
        {
            let normals = [];
            let n = v3new();
            let vertices = tempMesh.geometry.vertices;
            for (let i = 0; i < vertices.length; i += 3)
            {
                v3setXYZ(n, vertices[i], vertices[i+1], vertices[i+2]);
                v3norm(n);
                normals.push(n[0], n[1], n[2]);
            }
            mesh.geometry.normals = normals;
        }

        let data = tempMesh.geometry.vertices;
        let len = data.length;
        const UV_FACTOR = 1.0 / (2.0 * Math.PI);
        for (let i = 0; i < len; i += 3)
        {
            let vertex = data.slice(i, i+3);
            let x = Math.atan2(vertex[0], vertex[2]) || 0.0;
            let z = 0.5 * (vertex[1] + 1.0);
            let uv = [0.5 + UV_FACTOR * x, z];
            generator(vertex, uv, x, z);
            mesh.geometry.vertices.push(vertex[0], vertex[1], vertex[2]);
            mesh.geometry.uvs.push(uv[0], uv[1]);
        }

        if (params.smoothing === MeshGenerator.SMOOTHING_FLAT)
        {
            mesh.computeFlatNormals();
        }

        return mesh;
    }
}
MeshGenerator.METHOD_CYLINDER = "CYLINDER";
MeshGenerator.METHOD_PLANE = "PLANE";
MeshGenerator.METHOD_SPHERE = "SPHERE";
MeshGenerator.SMOOTHING_SMOOTH = "SMOOTH";
MeshGenerator.SMOOTHING_FLAT = "FLAT";
MeshGenerator.SMOOTHING_NONE = "NONE";
MeshGenerator.DEFAULT_XSTEPS = 12;
MeshGenerator.DEFAULT_ZSTEPS = 10;
MeshGenerator.DEFAULT_SUBDIVISIONS = 3;
MeshGenerator.IDENTITY = function() { }

// @end
