let cameraRadius = 800;
let cameraSpeed = 0.1;
let maxSodasLevels = 4;
let baseOctahedronSize = 250;

// --- Scenario 1 Variables ---
let phaseDuration = 400; // Frames per phase transition
let totalDuration = 3 * phaseDuration; // Total loop length

function setup() {
  createCanvas(window.innerWidth, window.innerHeight, WEBGL);
  angleMode(DEGREES);
  strokeWeight(2);
  noFill();
  stroke(220, 190, 120);
  describe(
    "Users can click and drag to orbit a complex, recursive 3D geometric structure inspired by Lithuanian straw art (Sodas). The camera also smoothly orbits the structure automatically."
  );
}

function draw() {
  background(20, 30, 40); // Dark, ethereal background
  orbitControl();

  // --- CAMERA PRESENTATION LOGIC (SCENARIO 1) ---
  let t = (frameCount % totalDuration) / phaseDuration; // Current progress through the phase (0.0 to 3.0)

  // Determine current phase
  if (t < 1.0) {
    // Phase 1: Wide Orbit (X-Z Plane)
    setCameraPosition(t, "orbit");
  } else if (t < 2.0) {
    // Phase 2: Vertical Reveal (High to Low)
    setCameraPosition(t - 1.0, "vertical");
  } else {
    // Phase 3: Detail Zoom (Static close-up orbit)
    setCameraPosition(t - 2.0, "zoom");
  }

  // --- DRAWING THE RECURSIVE "SODAS" STRUCTURE ---
  push();
  // rotateY(frameCount * 0.2);
  // rotateX(sin(frameCount * 0.1) * 10);
  drawSodas(0, 0, 0, baseOctahedronSize, 0);
  pop();
}

// Function to control camera position based on phase and progress 't'
function setCameraPosition(t, phase) {
  let camX, camY, camZ;
  let lookX = 0,
    lookY = 0,
    lookZ = 0; // Always target the center

  if (phase === "orbit") {
    // Continuous, smooth circular motion (like the original code)
    let angle = t * 360 * cameraSpeed;
    camX = cameraRadius * sin(angle);
    camY = 0;
    camZ = cameraRadius * cos(angle);
  } else if (phase === "vertical") {
    // Transition from high to low position
    let startY = 600; // Start high
    let endY = -600; // End low
    let fixedXZ = 10; // Keep X and Z close to the center

    // Use lerp for smooth transition over time 't'
    camX = fixedXZ;
    camY = lerp(startY, endY, t);
    camZ = fixedXZ;

    // Look slightly up or down as we pass
    lookY = lerp(100, -100, t);
  } else if (phase === "zoom") {
    // Zoom in close and orbit a detail
    let zoomRadius = 300; // Smaller orbit radius
    let detailAngle = t * 360 * 0.5; // Slower rotation

    // Position camera closer
    camX = zoomRadius * sin(detailAngle);
    camY = 150 + sin(detailAngle * 2) * 50; // Add subtle bobbing
    camZ = zoomRadius * cos(detailAngle);

    // Target a specific vertex connection point (e.g., top main branch)
    lookY = baseOctahedronSize / 2;
  }

  camera(camX, camY, camZ, lookX, lookY, lookZ, 0, 1, 0);
}

// --- RECURSIVE SODAS AND OCTAHEDRON FUNCTIONS (Unchanged from last step) ---

// Recursive function to draw the Sodas structure
// x, y, z: position of the current octahedron
// currentSize: size of the current octahedron
// level: current recursion depth
function drawSodas(x, y, z, currentSize, level) {
  if (level >= maxSodasLevels) {
    return; // Stop recursion at max level
  }

  push();
  translate(x, y, z);

  // Subtle self-rotation for each octahedron based on its level
  // rotateY(frameCount * 0.5 + level * 30);
  // rotateX(frameCount * 0.3 + level * 20);

  // Draw the current octahedron's wireframe
  drawOctahedronWireframe(currentSize);

  // Recursively add smaller octahedrons to the vertices of the current one
  let nextSize = currentSize * 0.5; // Smaller size for the next level
  let offset = currentSize / 2 + nextSize / 2; // Distance to place next octahedron at vertex

  // Vertices for an octahedron (simplified to 6 points)
  let v = [];
  v[0] = createVector(0, offset, 0); // Top
  v[1] = createVector(offset, 0, 0); // Right
  v[2] = createVector(0, 0, offset); // Front
  v[3] = createVector(-offset, 0, 0); // Left
  v[4] = createVector(0, 0, -offset); // Back
  v[5] = createVector(0, -offset, 0); // Bottom

  // Attach smaller Sodas structures to each vertex
  drawSodas(v[0].x, v[0].y, v[0].z, nextSize, level + 1);
  drawSodas(v[1].x, v[1].y, v[1].z, nextSize, level + 1);
  drawSodas(v[2].x, v[2].y, v[2].z, nextSize, level + 1);
  drawSodas(v[3].x, v[3].y, v[3].z, nextSize, level + 1);
  drawSodas(v[4].x, v[4].y, v[4].z, nextSize, level + 1);
  drawSodas(v[5].x, v[5].y, v[5].z, nextSize, level + 1);

  pop();
}

// Function to draw a simplified octahedron wireframe
function drawOctahedronWireframe(size) {
  let h = size / 2;

  // Vertices for an octahedron
  let v = [];
  v[0] = createVector(0, h, 0);
  v[1] = createVector(h, 0, 0);
  v[2] = createVector(0, 0, h);
  v[3] = createVector(-h, 0, 0);
  v[4] = createVector(0, 0, -h);
  v[5] = createVector(0, -h, 0);

  // Draw lines to connect vertices to form the octahedron's edges
  // Top pyramid
  drawLine(v[0], v[1]);
  drawLine(v[0], v[2]);
  drawLine(v[0], v[3]);
  drawLine(v[0], v[4]);
  // Base square
  drawLine(v[1], v[2]);
  drawLine(v[2], v[3]);
  drawLine(v[3], v[4]);
  drawLine(v[4], v[1]);
  // Bottom pyramid
  drawLine(v[5], v[1]);
  drawLine(v[5], v[2]);
  drawLine(v[5], v[3]);
  drawLine(v[5], v[4]);
}

// Helper function to draw a line between two p5.Vector points
function drawLine(v1, v2) {
  line(v1.x, v1.y, v1.z, v2.x, v2.y, v2.z);
}

// The updated code now implements the **Standard Showcase** (Scenario 1) using a simple state machine based on the `frameCount`. The camera will automatically cycle through:

// 1.  **Wide Orbit** (0 to 400 frames)
// 2.  **Vertical Reveal** (400 to 800 frames)
// 3.  **Detail Zoom** (800 to 1200 frames)

// After 1200 frames, the cycle repeats. You can still **click and drag** to take control of the camera at any time thanks to `orbitControl()`.

// Let me know if you'd like to try implementing one of the other scenarios!
