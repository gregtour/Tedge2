// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:Plane
// after:()
// include:()
// }

class Plane
{
    constructor(normal, offset)
    {
        this.normal = normal;
        this.offset = offset;
    }
}

// @end

// @build {
// class:Plane
// after:()
// include:()
// }

class Surface
{
    constructor(vertices, normal)
    {
        this.vertices = vertices;
        this.normal = normal;
    }
}

// @end


// @build {
// class:SolidVolume
// after:()
// include:($Logger,$3D,Mesh,Plane)
// }

class SolidVolume extends SceneNode
{

/*
 BOOL Plane3D::Intersects(const Plane3D &other1, const Plane3D &other2, Vector4 &intersectionPoint) const {
     float denom = DotProduct(CrossProduct(m_Normal, other1.m_Normal), other2.m_Normal);
     if( abs(denom) < EPSILON ) {
         return FALSE;
     }
     intersectionPoint = ( -(m_distance * CrossProduct(other1.m_Normal, other2.m_Normal)) - 
            (other1.m_distance * CrossProduct(other2.m_Normal, m_Normal)) - 
            (other2.m_distance * CrossProduct(m_Normal, other1.m_Normal)) )/denom; 
     return TRUE;
 }
*/
    static sortVerticesCCW(vertices, normal)
    {
        let barycenterOrigin = v3newXYZ(0.0, 0.0, 0.0);
        let sortedVertices = [];
        let sortedAngles = [];

        let inverseCount = -(1.0 / surfaceVertices.length);
        for (let vertex of surfaceVertices)
        {
            v3eqAddScaled(barycenterOrigin, vertex, inverseCount);
        }

        let xAxis = v3new();
        let zAxis = v3new();

        v3eqAdd(xAxis, surfaceVertices[0], barycenterOrigin);
        v3norm(xAxis);
        v3eqCross(zAxis, xAxis, normal);
        v3norm(zAxis);

        for (let vertex of surfaceVertices)
        {
            v3eqAdd($3D.temp.vec3, vertex, barycenterOrigin);
            let x = v3dot(xAxis, $3D.temp.vec3);
            let z = v3dot(zAxis, $3D.temp.vec3);
            let angle = Math.atan2(z, x);

            let index = 0;
            while (index < sortedAngles.length && angle < sortedAngles[index]) {
                index++;
            }

            sortedAngles.splice(index, 0, angle);
            sortedVertices.splice(index, 0, vertex);
        }

        return sortedVertices;
    }

    static fromCuttingPlanes(planes)
    {
        const EPSILON = 0.01;

        let cross1 = v3new();
        let cross2 = v3new();
        let cross3 = v3new();

        let surfaces = [];

        for (let i = 0; i < planes.length; i++)
        {
            let surfaceLoop = [];

            for (let j = 0; j < planes.length; j++)
            {
                if (j === i) continue;

                v3eqCross(cross1, planes[i].normal, planes[j].normal);
                if (v3len2(cross1) < EPSILON) continue;

                for (let k = 0; k < planes.length; k++)
                {
                    if (k === i || k === j) continue;

                    let product = v3dot(cross1, planes[k].normal);
                    if (Math.abs(product) < EPSILON) continue;

                    v3eqCross(cross2, planes[j].normal, planes[k].normal);
                    v3eqCross(cross3, planes[k].normal, planes[i].normal);

                    v3setXYZ($3D.temp.vec3, 0.0, 0.0, 0.0);

                    v3eqScaled($3D.temp.vec3, cross2, -planes[i].offset);
                    v3eqAddScaled($3D.temp.vec3, $3D.temp.vec3, cross3, -planes[j].offset);
                    v3eqAddScaled($3D.temp.vec3, $3D.temp.vec3, cross1, -planes[k].offset);

                    surfaceLoop.push(v3setV($3D.temp.vec3));
                }
            }

            let sortedLoop = SolidVolume.sortSurfaceVerticesCCW(surfaceLoop, planes[i].normal);
            surfaces.push(new Surface(sortedLoop, planes[i].normal));
        }

        return SolidVolume.fromSurfaceList(surfaces, false);
    }

    static fromSurfaceList(surfaces, isDoubleSided)
    {
        let solid = new SolidVolume();

        for (let surface of surfaces)
        {
            solid.collisionSurfaces.push(surface);

            for (let i = 1; i < surface.vertices.length - 1; i++)
            {
                solid.mesh.geometry.vertices.push(surface.vertices[0][0], surface.vertices[0][1], surface.vertices[0][2]);
                solid.mesh.geometry.vertices.push(surface.vertices[i][0], surface.vertices[i][1], surface.vertices[i][2]);
                solid.mesh.geometry.vertices.push(surface.vertices[i+1][0], surface.vertices[i+1][1], surface.vertices[i+1][2]);

                if (isDoubleSided) {
                    solid.mesh.geometry.vertices.push(surface.vertices[0][0], surface.vertices[0][1], surface.vertices[0][2]);
                    solid.mesh.geometry.vertices.push(surface.vertices[i+1][0], surface.vertices[i+1][1], surface.vertices[i+1][2]);
                    solid.mesh.geometry.vertices.push(surface.vertices[i][0], surface.vertices[i][1], surface.vertices[i][2]);
                }
            }

            if (isDoubleSided) {
                let reverseSurface = new Surface(surface.vertices.slice().reverse(), v3newXYZ(-surface.normal[0], -surface.normal[1], -surface.normal[2]));
                solid.collisionSurfaces.push(new Surface());
            }
        }

        return solid;
    }

    static fromExtrudedSurface(surface, extrusionVector)
    {

    }

    constructor()
    {
        super();

        this.mesh = new Mesh();
        this.collisionSurfaces = [];
    }
}

// @end
