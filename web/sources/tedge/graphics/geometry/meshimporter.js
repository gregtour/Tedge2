// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:MeshImporter
// after:()
// include:($Logger,$Cache,Mesh)
// include:(va3transformM4)
// }

class MeshImporter
{
    static create(url, optTransform)
    {
        let mesh = $Cache.fetch("mesh", url);
        if (mesh) 
        {
            return mesh;
        }
        mesh = MeshLoader._load(url, optTransform);
        return $Cache.place("mesh", mesh.name, mesh);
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
            /*
            let transformed = [];
            let vertex = v4new();
            let vertices = mesh.geometry.vertices;
            for (let i = 0; i < vertices.length - 2; i += 3)
            {
                v4setXYZW(vertex, vertices[i], vertices[i+1], vertices[i+2], 1.0);
                v4eqTransformM4(vertex, vertex, optTransform);
                transformed.push(vertex[0], vertex[1], vertex[2]);
            }
            mesh.geometry.vertices = transformed;
            */
            va3transformM4(mesh.geometry.vertices, optTransform);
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
