# Computer Graphics Project Report Notes: ZigZag Omega

This document outlines the computer graphics (CG) principles and WebGL/Three.js rendering pipeline concepts demonstrated in the **ZigZag Omega** project.

---

## 1. Perspective Projection & View Frustum
The project uses R3F/Three.js `PerspectiveCamera` to project the 3D scene coordinate space onto the 2D viewport.
- **Depth Cueing (Perspective Division):** Unlike orthographic projection, perspective projection scales objects inversely proportional to their distance from the viewer ($z$-depth). This simulates human vision (things further away appear smaller).
- **Mathematical Projection Matrix:**
  The transformation from eye coordinates to clip coordinates is defined by the perspective projection matrix $P$:
  $$P = \begin{bmatrix} \frac{\cot(fov/2)}{aspect} & 0 & 0 & 0 \\ 0 & \cot(fov/2) & 0 & 0 \\ 0 & 0 & \frac{f+n}{n-f} & \frac{2fn}{n-f} \\ 0 & 0 & -1 & 0 \end{bmatrix}$$
  where $fov$ is the field-of-view, $aspect$ is the aspect ratio, and $n$ and $f$ are the near and far clipping planes. The homogeneous coordinate $w$ becomes $-z_e$, enabling division by depth during rasterization.
- **Frustum Culling:** Elements outside the view frustum (defined by the camera's FOV, aspect ratio, near, and far planes) are discarded early in the graphics pipeline to minimize vertex shader operations.

---

## 2. Affine Transformations
All object placements, movements, and orientations are governed by 3D affine transformations. These are represented using $4\times4$ homogeneous transformation matrices, combining translation, rotation, and scaling:
$$M = T \cdot R \cdot S$$

### A. Translation ($T$)
Translates vertices by a displacement vector $(d_x, d_y, d_z)$:
$$T(d_x, d_y, d_z) = \begin{bmatrix} 1 & 0 & 0 & d_x \\ 0 & 1 & 0 & d_y \\ 0 & 0 & 1 & d_z \\ 0 & 0 & 0 & 1 \end{bmatrix}$$
* **Application:** Used for the ball's continuous rolling movement, tile falling displacement along the Y-axis, and vertical collectible hovering (`Math.sin(time)`).

### B. Rotation ($R$)
Rotates vertices around a designated axis. 
* **Quaternions for Ball Rolling:** To avoid gimbal lock and provide smooth, continuous arbitrary axis rotation, the ball's rotation is calculated using quaternions. A quaternion $q = (\cos(\theta/2), \mathbf{u}\sin(\theta/2))$ represents a rotation of angle $\theta$ around a unit axis vector $\mathbf{u}$.
  * The rotation axis is calculated as $\mathbf{u} = \mathbf{v}_{move} \times \mathbf{u}_y$ (perpendicular to movement direction).
  * The incremental rotation is combined with the ball's orientation quaternion: $q_{new} = q_{inc} \cdot q_{old}$.
* **Application:** Used for collectible spinning around the Y-axis, ufo skin ring tilt, and portal rotation.

### C. Scaling ($S$)
Scales vertices along coordinate axes:
$$S(s_x, s_y, s_z) = \begin{bmatrix} s_x & 0 & 0 & 0 \\ 0 & s_y & 0 & 0 \\ 0 & 0 & s_z & 0 \\ 0 & 0 & 0 & 1 \end{bmatrix}$$
* **Application:** Pulsing animations of the goal portal core (`1.0 + Math.sin(time) * 0.08`), coin scale-down upon collection, and level transition zooms.

---

## 3. Local-to-World-to-Screen Pipeline
The WebGL pipeline processes vertex positions through a chain of coordinate systems:
1. **Local Space (Model Space):** Vertex coordinates relative to the object's origin (e.g., center of a sphere).
2. **World Space:** Multiplied by the Model matrix ($M_{world}$): positions the object in the game world.
3. **View Space (Camera Space):** Multiplied by the View matrix ($V$): aligns coordinates with the camera's optical axis.
4. **Clip Space:** Multiplied by the Projection matrix ($P$): maps coordinates to a normalized device coordinate (NDC) cube range $[-1, 1]$.
5. **Screen Space (Viewport):** Viewport transform maps $[-1, 1]$ coordinates to actual screen pixel locations.

Vertex Shader operation:
$$\mathbf{v}_{clip} = P \cdot V \cdot M_{world} \cdot \mathbf{v}_{local}$$

---

## 4. Geometry Representation
Objects are constructed using boundary representations (B-Reps) consisting of polygonal meshes (vertices, faces, normals):
- **BoxGeometry (Tiles):** Solid cube meshes defined by 8 vertices, 12 triangular faces, and surface normals.
- **SphereGeometry (Ball):** UV sphere approximation with configurable ring segments. Normals point outward radially, allowing smooth Phong shading interpolation.
- **CylinderGeometry (Coins):** Radial meshes creating flat discs.
- **TorusGeometry (Portal outer frames):** Ring shapes formed by orbiting a circle around a coplanar axis.

---

## 5. Lighting Models
To simulate illumination, the project leverages standard WebGL lighting models computed in fragment shaders (based on the Phong reflection equation):
$$I = I_{ambient} + I_{diffuse} + I_{specular} + I_{emissive}$$

- **Ambient Light (Omnidirectional):** Simulates indirect global illumination by adding a uniform intensity color to all fragments:
  $$I_{ambient} = k_a \cdot L_a$$
- **Directional Light (Solar rays):** Models an infinite light source. Rays are parallel, and intensity is determined by the cosine of the angle between surface normal $\mathbf{N}$ and light direction vector $\mathbf{L}$ (Lambert's Cosine Law):
  $$I_{diffuse} = k_d \cdot L_d \cdot \max(0, \mathbf{N} \cdot \mathbf{L})$$
- **Point Lights (Portal/Collectibles):** Spherical light sources emanating from a single coordinate point. Light intensity undergoes quadratic attenuation with distance $d$:
  $$I_{point} = \frac{L_{point}}{a \cdot d^2 + b \cdot d + c}$$
  Provides local highlights on nearby tiles, accentuating depth.
- **Emissive Materials (Neon/Lava/UFO):** Material property that outputs light color directly from the fragment shader regardless of light vectors, making them appear self-luminous.

---

## 6. Real-Time Shadow Mapping
Real-time shadow casting and receiving is implemented using **Shadow Maps**:
1. **Depth Pass (Shadow Map generation):** The scene is rendered from the perspective of the Directional Light source. Only the depth of the closest fragments is stored in a depth texture (Shadow Map).
2. **Rendering Pass (Shadow testing):** When rendering from the camera's perspective, the position of each fragment in light-space is calculated. The fragment's depth is compared against the stored depth in the shadow map:
   * If $z_{light} > \text{shadow\_depth}$, the fragment is in shadow (receive shadows).
   * Otherwise, the fragment is lit.
- **Bias Filtering:** Shadow bias is applied to prevent "shadow acne" artifacts caused by precision limitations in depth textures.

---

## 7. Texture & Material Mapping
Materials use complex pixel shading maps to simulate physical properties:
- **Procedural Canvas Textures:** Implemented to avoid slow network fetches. Built-in HTML canvas elements draw noise patterns (e.g. lava cracks, marble lines) and upload them to GPU textures using `THREE.CanvasTexture`.
- **Specular Maps (Metalness & Roughness):**
  - **Metalness:** Dictates if reflections are colored by the material (dielectric vs. conductor).
  - **Roughness:** Controls specular highlight scattering. Low roughness yields sharp reflections, while high roughness scatters specular rays (diffuse finish).
- **Physical Refraction & Transmission (Ice skin/Crystals):** Implemented via `MeshPhysicalMaterial`. Simulates physical glass refraction using the Index of Refraction (IOR = 1.31 for ice) and WebGL color transmission blend buffers to refract rays of background elements.
