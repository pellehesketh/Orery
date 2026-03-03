export function create_tetrahedron() {
  const M_SQRT2 = Math.sqrt(2.0);
  const M_SQRT6 = Math.sqrt(6.0);

  // Tetrahedron vertices on unit sphere (normalized)
  //prettier-ignore
  const vertices = new Float32Array([
    0.0, 0.0, 1.0, 1.0,                    // v0: top vertex
    0.0, (2.0 * M_SQRT2) / 3.0, -1.0 / 3.0, 1.0,  // v1: front-right vertex
    -M_SQRT6 / 3.0, -M_SQRT2 / 3.0, -1.0 / 3.0, 1.0, // v2: front-left vertex
    M_SQRT6 / 3.0, -M_SQRT2 / 3.0, -1.0 / 3.0, 1.0,  // v3: back vertex
  ]);

  // Indices for 4 triangular faces with CCW winding when viewed from outside
  // Each triangle: 3 vertices, frontFace: "ccw" means counter-clockwise = front
  //prettier-ignore
  const tet_indices = new Uint32Array([
    0, 1, 2,  // bottom face: v0->v1->v2 (CCW when viewed from below)
    0, 3, 1,  // right face: v0->v3->v1 (CCW when viewed from right)
    1, 3, 2,  // back face: v1->v3->v2 (CCW when viewed from back)
    0, 2, 3,  // left face: v0->v2->v3 (CCW when viewed from left)
  ]);

  // Colors for each vertex
  //prettier-ignore
  const colors = new Float32Array([
    0.8, 0.8, 0.8, 1.0, // Light grey for vertex 0
    0.6, 0.6, 0.6, 1.0, // Medium grey for vertex 1
    0.4, 0.4, 0.4, 1.0, // Darker grey for vertex 2
    0.2, 0.2, 0.2, 1.0, // Dark grey for vertex 3
  ]);

  // Compute normals (normalized positions for sphere)
  const normals = new Float32Array(vertices.length);
  for (let i = 0; i < vertices.length; i += 4) {
    const len = Math.sqrt(
      vertices[i] ** 2 + vertices[i + 1] ** 2 + vertices[i + 2] ** 2
    );
    normals[i] = vertices[i] / len;
    normals[i + 1] = vertices[i + 1] / len;
    normals[i + 2] = vertices[i + 2] / len;
    normals[i + 3] = 1.0; // w component (unused for normals)
  }

  // Interleave position and color data
  //prettier-ignore
  // Interleave: position (vec4f), color (vec4f), normal (vec3f) -> 11 floats per vertex
  const tet_vertexData = new Float32Array(11 * 4); // 4 vertices
  for (let i = 0; i < 4; i++) {
    tet_vertexData[i * 11 + 0] = vertices[i * 4 + 0]; // pos x
    tet_vertexData[i * 11 + 1] = vertices[i * 4 + 1]; // pos y
    tet_vertexData[i * 11 + 2] = vertices[i * 4 + 2]; // pos z
    tet_vertexData[i * 11 + 3] = vertices[i * 4 + 3]; // pos w
    tet_vertexData[i * 11 + 4] = colors[i * 4 + 0]; // color r
    tet_vertexData[i * 11 + 5] = colors[i * 4 + 1]; // color g
    tet_vertexData[i * 11 + 6] = colors[i * 4 + 2]; // color b
    tet_vertexData[i * 11 + 7] = colors[i * 4 + 3]; // color a
    tet_vertexData[i * 11 + 8] = normals[i * 4 + 0]; // normal x
    tet_vertexData[i * 11 + 9] = normals[i * 4 + 1]; // normal y
    tet_vertexData[i * 11 + 10] = normals[i * 4 + 2]; // normal z
  }

  return { vertices, tet_indices, tet_vertexData };
}

export function add_subdivisions(vertices, indices) {
  vertices = Array.from(vertices);
  indices = Array.from(indices);

  const numTriangles = indices.length / 3;
  const numNewVertices = numTriangles * 3; // 3 midpoints per triangle
  const finalVertexCount = vertices.length + numNewVertices * 4;
  const finalIndexCount = numTriangles * 4 * 3; // 4 triangles per original, 3 indices each

  // Pre-allocate final arrays
  const newVertices = new Array(finalVertexCount);
  const newIndices = new Array(finalIndexCount);

  // Copy existing vertices
  for (let i = 0; i < vertices.length; i++) {
    newVertices[i] = vertices[i];
  }

  let vertexIndex = vertices.length / 4; // Next available vertex index
  let indexPos = 0; // Position in newIndices array

  // Process all triangles in one pass
  for (let i = 0; i < indices.length; i += 3) {
    const v0 = indices[i];
    const v1 = indices[i + 1];
    const v2 = indices[i + 2];

    // Calculate midpoints with normalization
    const mid01 = vertexIndex++;
    const mid12 = vertexIndex++;
    const mid20 = vertexIndex++;

    // Helper function to calculate normalized midpoint
    const calculate_normalized_midpoint = (v1, v2, targetIndex) => {
      const mx = (vertices[v1 * 4] + vertices[v2 * 4]) * 0.5;
      const my = (vertices[v1 * 4 + 1] + vertices[v2 * 4 + 1]) * 0.5;
      const mz = (vertices[v1 * 4 + 2] + vertices[v2 * 4 + 2]) * 0.5;
      const len = Math.sqrt(mx * mx + my * my + mz * mz);
      newVertices[targetIndex * 4] = mx / len;
      newVertices[targetIndex * 4 + 1] = my / len;
      newVertices[targetIndex * 4 + 2] = mz / len;
      newVertices[targetIndex * 4 + 3] = 1.0;
    };

    // Calculate all three midpoints
    calculate_normalized_midpoint(v0, v1, mid01);
    calculate_normalized_midpoint(v1, v2, mid12);
    calculate_normalized_midpoint(v2, v0, mid20);

    // Create 4 new triangles with consistent CCW winding
    const newTriangles = [
      [v0, mid01, mid20], // Corner at v0 - maintains CCW
      [mid01, v1, mid12], // Corner at v1 - maintains CCW
      [mid20, mid12, v2], // Corner at v2 - maintains CCW
      [mid01, mid12, mid20], // Center - maintains CCW
    ];

    // Add all triangles to indices array
    for (const triangle of newTriangles) {
      newIndices[indexPos++] = triangle[0];
      newIndices[indexPos++] = triangle[1];
      newIndices[indexPos++] = triangle[2];
    }
  }

  console.log("Final indices length: ", newIndices.length);
  return { newVertices: newVertices, newIndices: newIndices };
}

export function subdivisionOfSphere(vertices, tet_indices, subdivide_level) {
  let currentVertices = vertices;
  let currentIndices = tet_indices;

  for (let i = 0; i < subdivide_level; i++) {
    const result = add_subdivisions(currentVertices, currentIndices);
    currentVertices = result.newVertices;
    currentIndices = result.newIndices;
  }

  return { vertices: currentVertices, indices: currentIndices };
}
