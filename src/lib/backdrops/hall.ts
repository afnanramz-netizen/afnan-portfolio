/**
 * THE HALL: the home page's background, a dark hall drawn live behind the page.
 *
 * A long stone hall seen from eye height: two rows of square columns, plaster walls, ceiling beams, a
 * polished floor, and deep stone doorways that divide it into rooms. Its only light is Garnet: lamps hidden
 * in the ceiling wash the walls in pools, bay by bay, and the floor reflects them. The columns and doorways
 * stand dark in front of that light. Nothing glows, floats or sparkles, and there are no particles.
 *
 * Motion is the visitor's own: scrolling walks the camera down the hall, and the pointer shifts the view a
 * little. With "reduce motion" the camera stands still.
 *
 * It only moves while it is told to (setRunning): on the home page that is while the jet engine is not drawing,
 * so the two 3D scenes never animate at the same time. If a device cannot draw it at a usable
 * speed it first draws fewer pixels and, if that is not enough, stops and says so (onStruggle).
 *
 * Written fresh with plain three.js. It shares no code with the jet engine and none with
 * the old background (src/lib/scene). Light is painted onto the walls as soft gradient pictures instead of
 * being calculated by real lamps, which looks the same from here and costs a phone almost nothing.
 */

export type HallColors = { obsidian: string; garnet: string; surface1: string; surface2: string; copper: string };
export type HallHandle = {
  dispose: () => void;
  /** Draw (true) or rest (false). A resting hall costs nothing and keeps its last picture. */
  setRunning: (on: boolean) => void;
  /** Jump to where the page is now and draw one picture. For a hall that comes back into sight while resting. */
  settle: () => void;
};
export type HallOptions = {
  /** no camera movement at all (the visitor asked for reduced motion) */
  still: boolean;
  /** where the walk begins: scrolling above this element's top edge does not move the camera */
  from?: HTMLElement | null;
  /** called once, after the hall has stopped itself because this device draws it too slowly */
  onStruggle?: () => void;
};

/** Sizes in metres. */
const LENGTH = 112;
const BAY = 8; // from one column to the next
const HALF_WIDTH = 8;
const HEIGHT = 8.5;
const FRONT = 6; // the hall starts this far behind the camera's first position
const ROOM = 3; // a doorway every three bays
const DOOR_HALF = 3.3; // half the width of a doorway
const DOOR_TOP = 6.2;
const BEAM = 0.55; // how deep a ceiling beam hangs

export async function startHall(host: HTMLElement, colors: HallColors, options: HallOptions): Promise<HallHandle | null> {
  const { still, from = null, onStruggle } = options;
  const THREE = await import("three");

  let renderer: import("three").WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
  } catch {
    return null; // no WebGL here: the page simply keeps its plain background
  }
  const small = window.innerWidth < 768;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.25 : 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(colors.obsidian, 1);
  const canvas = renderer.domElement;
  canvas.style.display = "block";
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  host.appendChild(canvas);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(colors.obsidian, 0.021); // distance fades to the page's own black
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 150);

  const disposables: Array<{ dispose: () => void }> = [];
  const keep = <T extends { dispose: () => void }>(thing: T): T => {
    disposables.push(thing);
    return thing;
  };

  /* ---- two small pictures, drawn once ---- */

  /** Fine grain, so large dark surfaces look like plaster and stone instead of flat colour. */
  function grain(repeatX: number, repeatY: number) {
    const size = 128;
    const picture = document.createElement("canvas");
    picture.width = picture.height = size;
    const pen = picture.getContext("2d");
    if (pen) {
      const pixels = pen.createImageData(size, size);
      // the same grain every time (no Math.random), so the hall never changes between visits
      let seed = 7;
      for (let i = 0; i < pixels.data.length; i += 4) {
        seed = (seed * 16807) % 2147483647;
        const value = 208 + (seed % 48);
        pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = value;
        pixels.data[i + 3] = 255;
      }
      pen.putImageData(pixels, 0, 0);
    }
    const texture = keep(new THREE.CanvasTexture(picture));
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(repeatX, repeatY);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }

  /** The pool of light a hidden ceiling lamp throws down a wall: brightest just under the ceiling, fading down. */
  function wash(strength: number) {
    const picture = document.createElement("canvas");
    picture.width = 128;
    picture.height = 256;
    const pen = picture.getContext("2d");
    if (pen) {
      const red = parseInt(colors.garnet.slice(1, 3), 16);
      const green = parseInt(colors.garnet.slice(3, 5), 16);
      const blue = parseInt(colors.garnet.slice(5, 7), 16);
      pen.translate(64, 14);
      pen.scale(1, 2.5);
      const light = pen.createRadialGradient(0, 0, 2, 0, 0, 62);
      light.addColorStop(0, `rgba(${red},${green},${blue},${strength})`);
      light.addColorStop(0.38, `rgba(${red},${green},${blue},${strength * 0.5})`);
      light.addColorStop(0.72, `rgba(${red},${green},${blue},${strength * 0.13})`);
      light.addColorStop(1, `rgba(${red},${green},${blue},0)`);
      pen.fillStyle = light;
      pen.fillRect(-64, -8, 128, 104);
    }
    const texture = keep(new THREE.CanvasTexture(picture));
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }

  /** A surface lit from above: `top` at its upper edge, falling to `bottom` by the middle. */
  function shade(top: string, bottom: string) {
    const picture = document.createElement("canvas");
    picture.width = 4;
    picture.height = 128;
    const pen = picture.getContext("2d");
    if (pen) {
      const fall = pen.createLinearGradient(0, 0, 0, 128);
      fall.addColorStop(0, top);
      fall.addColorStop(0.55, bottom);
      fall.addColorStop(1, bottom);
      pen.fillStyle = fall;
      pen.fillRect(0, 0, 4, 128);
    }
    const texture = keep(new THREE.CanvasTexture(picture));
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }

  /* ---- the room: everything that the polished floor reflects ---- */

  const room = new THREE.Group();
  const middle = -LENGTH / 2 + FRONT; // z of the hall's middle
  const plaster = keep(new THREE.MeshBasicMaterial({ color: colors.surface1, map: grain(18, 2) }));

  // the two long walls
  const wallShape = keep(new THREE.PlaneGeometry(LENGTH, HEIGHT));
  for (const side of [-1, 1]) {
    const wall = new THREE.Mesh(wallShape, plaster);
    wall.position.set(side * HALF_WIDTH, HEIGHT / 2, middle);
    wall.rotation.y = (-side * Math.PI) / 2;
    room.add(wall);
  }
  // the end wall
  const endWall = new THREE.Mesh(keep(new THREE.PlaneGeometry(HALF_WIDTH * 2, HEIGHT)), plaster);
  endWall.position.set(0, HEIGHT / 2, -LENGTH + FRONT);
  room.add(endWall);

  // pools of Garnet light on the walls: one in every bay, on the left wall and the right wall in turn.
  // They are one object with many copies, so all of them are drawn in one go.
  const light = keep(
    new THREE.MeshBasicMaterial({ map: wash(0.78), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  light.dithering = true;
  const bays = LENGTH / BAY;
  const place = new THREE.Matrix4();
  const turn = new THREE.Matrix4();
  const pools = keep(new THREE.InstancedMesh(keep(new THREE.PlaneGeometry(BAY * 1.5, HEIGHT)), light, bays));
  for (let bay = 0; bay < bays; bay++) {
    const side = bay % 2 === 0 ? -1 : 1;
    place.makeTranslation(side * (HALF_WIDTH - 0.03), HEIGHT / 2, FRONT - BAY / 2 - bay * BAY);
    place.multiply(turn.makeRotationY((-side * Math.PI) / 2));
    pools.setMatrixAt(bay, place);
  }
  pools.instanceMatrix.needsUpdate = true;
  pools.frustumCulled = false; // they line the whole hall, so some are always in view
  pools.renderOrder = 2;
  room.add(pools);
  // and one wide, quiet pool on the end wall, where the hall is heading
  const endLight = new THREE.Mesh(keep(new THREE.PlaneGeometry(HALF_WIDTH * 2, HEIGHT)), light);
  endLight.position.set(0, HEIGHT / 2, -LENGTH + FRONT + 0.03);
  endLight.renderOrder = 2;
  room.add(endLight);

  // Columns and doorways are stone boxes. Every face of a box has its own tone, so a box reads as a solid
  // without real lamps. All the faces are gathered into two objects (plain stone, and the lit inner faces of
  // the doorways), so the whole lot is drawn in two goes instead of one go per face.
  type Tone = import("three").Color | null;
  const TO_AISLE = new THREE.Color("#0f0e0e");
  const TO_CAMERA = new THREE.Color(colors.surface2);
  const AWAY = new THREE.Color("#0a0a0a");
  const DOOR_FRONT = new THREE.Color("#0d0c0c");
  const LIT: Tone = null; // an inner face of a doorway: it gets the lit material instead of a tone
  const stoneFaces = { position: [] as number[], uv: [] as number[], color: [] as number[], index: [] as number[] };
  const litFaces = { position: [] as number[], uv: [] as number[], index: [] as number[] };

  /** Adds a box centred on x, y, z. Tones in the order of a box's faces: +x, -x, +y, -y, +z (towards the camera), -z. */
  function addBox(width: number, height: number, depth: number, x: number, y: number, z: number, tones: Tone[]) {
    const box = new THREE.BoxGeometry(width, height, depth); // 4 corners and 6 index numbers per face, face after face
    const corner = box.getAttribute("position");
    const uv = box.getAttribute("uv");
    const index = box.getIndex();
    if (!index) return;
    for (let face = 0; face < 6; face++) {
      const tone = tones[face];
      const into = tone ? stoneFaces : litFaces;
      const first = into.position.length / 3;
      for (let v = face * 4; v < face * 4 + 4; v++) {
        into.position.push(corner.getX(v) + x, corner.getY(v) + y, corner.getZ(v) + z);
        into.uv.push(uv.getX(v), uv.getY(v));
        if (tone) stoneFaces.color.push(tone.r, tone.g, tone.b);
      }
      for (let i = face * 6; i < face * 6 + 6; i++) into.index.push(index.getX(i) - face * 4 + first);
    }
    box.dispose();
  }

  // two rows of square columns. Each stops under its ceiling beam: if a column ran up through the beam, the two
  // would share a surface there and the picture would flicker between them.
  const columnHeight = HEIGHT - BEAM;
  for (let i = 0; i <= bays; i++) {
    for (const side of [-1, 1]) {
      addBox(0.7, columnHeight, 0.7, side * (HALF_WIDTH - 2.6), columnHeight / 2, FRONT - i * BAY, [TO_AISLE, TO_AISLE, AWAY, AWAY, TO_CAMERA, AWAY]);
    }
  }
  // deep stone doorways across the hall: each is dark towards the visitor, and its inner faces catch a little
  // of the light of the room beyond. Walking through them is what makes the hall a line of rooms.
  for (let z = FRONT - ROOM * BAY - BAY / 2; z > -LENGTH + FRONT + BAY; z -= ROOM * BAY) {
    for (const side of [-1, 1]) {
      const pierWidth = HALF_WIDTH - DOOR_HALF;
      addBox(pierWidth, HEIGHT, 1.2, side * (DOOR_HALF + pierWidth / 2), HEIGHT / 2, z, [LIT, LIT, AWAY, AWAY, DOOR_FRONT, AWAY]);
    }
    const lintelHeight = HEIGHT - DOOR_TOP;
    addBox(DOOR_HALF * 2, lintelHeight, 1.2, 0, DOOR_TOP + lintelHeight / 2, z, [AWAY, AWAY, AWAY, LIT, DOOR_FRONT, AWAY]);
  }

  const stoneShape = keep(new THREE.BufferGeometry());
  stoneShape.setAttribute("position", new THREE.Float32BufferAttribute(stoneFaces.position, 3));
  stoneShape.setAttribute("uv", new THREE.Float32BufferAttribute(stoneFaces.uv, 2));
  stoneShape.setAttribute("color", new THREE.Float32BufferAttribute(stoneFaces.color, 3));
  stoneShape.setIndex(stoneFaces.index);
  room.add(new THREE.Mesh(stoneShape, keep(new THREE.MeshBasicMaterial({ map: grain(1, 6), vertexColors: true }))));

  const litShape = keep(new THREE.BufferGeometry());
  litShape.setAttribute("position", new THREE.Float32BufferAttribute(litFaces.position, 3));
  litShape.setAttribute("uv", new THREE.Float32BufferAttribute(litFaces.uv, 2));
  litShape.setIndex(litFaces.index);
  const litTone = new THREE.Color(colors.surface2).lerp(new THREE.Color(colors.garnet), 0.2);
  room.add(new THREE.Mesh(litShape, keep(new THREE.MeshBasicMaterial({ map: shade(`#${litTone.getHexString()}`, "#0c0b0b") }))));
  scene.add(room);

  // the reflection: the same room upside down under the floor, seen through the floor's polish
  const reflection = room.clone(true);
  reflection.scale.y = -1;
  reflection.traverse((part) => {
    part.renderOrder = 0; // drawn before the floor, which then lies over it
    if (part instanceof THREE.InstancedMesh) keep(part); // the copy holds its own list of positions
  });
  scene.add(reflection);

  /* ---- floor, ceiling, beams, one inlay ---- */

  const floor = new THREE.Mesh(
    keep(new THREE.PlaneGeometry(HALF_WIDTH * 2, LENGTH)),
    keep(new THREE.MeshBasicMaterial({ color: colors.obsidian, map: grain(4, 30), transparent: true, opacity: 0.76 })),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, middle);
  floor.renderOrder = 1;
  scene.add(floor);

  const ceiling = new THREE.Mesh(
    keep(new THREE.PlaneGeometry(HALF_WIDTH * 2, LENGTH)),
    keep(new THREE.MeshBasicMaterial({ color: "#090909" })),
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, HEIGHT, middle);
  scene.add(ceiling);

  const beams = new THREE.InstancedMesh(
    keep(new THREE.BoxGeometry(HALF_WIDTH * 2, BEAM, 0.7)),
    keep(new THREE.MeshBasicMaterial({ color: "#121010", map: grain(6, 1) })),
    bays + 1,
  );
  for (let i = 0; i <= bays; i++) {
    place.makeTranslation(0, HEIGHT - BEAM / 2, FRONT - i * BAY);
    beams.setMatrixAt(i, place);
  }
  beams.instanceMatrix.needsUpdate = true;
  scene.add(beams);

  // a thin copper inlay in the floor along each row of columns: small metal, not a light
  const inlay = keep(new THREE.MeshBasicMaterial({ color: colors.copper, transparent: true, opacity: 0.16 }));
  const inlayShape = keep(new THREE.PlaneGeometry(0.03, LENGTH));
  for (const side of [-1, 1]) {
    const line = new THREE.Mesh(inlayShape, inlay);
    line.rotation.x = -Math.PI / 2;
    line.position.set(side * (HALF_WIDTH - 3.6), 0.004, middle);
    line.renderOrder = 3;
    scene.add(line);
  }

  /* ---- the camera: the visitor's own walk ---- */

  const START = 3.5;
  const TRAVEL = 62; // metres walked from where the walk begins to the bottom of the page
  const view = { z: START, x: 0, y: 0, toZ: START, toX: 0, toY: 0 };
  let narrow = 1; // how much narrower the hall is built on this screen (1 = full width)
  const target = new THREE.Vector3();

  function readScroll() {
    const begin = from ? from.getBoundingClientRect().top + window.scrollY : 0;
    const range = document.documentElement.scrollHeight - window.innerHeight - begin;
    view.toZ = START - (range > 0 ? Math.min(1, Math.max(0, (window.scrollY - begin) / range)) : 0) * TRAVEL;
  }
  function onPointer(event: PointerEvent) {
    if (event.pointerType !== "mouse") return;
    view.toX = (event.clientX / window.innerWidth) * 2 - 1;
    view.toY = (event.clientY / window.innerHeight) * 2 - 1;
  }
  function resize() {
    const width = host.clientWidth || window.innerWidth;
    const height = host.clientHeight || window.innerHeight;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // A tall screen sees only a narrow slice of the hall. So the view opens wider there and the hall itself is
    // built narrower, which keeps its lit walls on a phone's screen instead of outside it.
    camera.fov = camera.aspect < 0.8 ? 66 : camera.aspect < 1.25 ? 54 : 42;
    narrow = camera.aspect < 0.8 ? 0.5 : camera.aspect < 1.25 ? 0.78 : 1;
    scene.scale.x = narrow;
    camera.updateProjectionMatrix();
  }
  function draw() {
    camera.position.set((0.9 + view.x * 0.32) * narrow, 1.72 - view.y * 0.1, view.z);
    target.set((0.15 + view.x * 0.5) * narrow, 2.5 - view.y * 0.2, view.z - 26);
    camera.lookAt(target);
    renderer.render(scene, camera);
  }

  let frame = 0;
  let running = false;
  let wanted = false; // the hall rests until setRunning(true)
  // A guard for weak devices. It looks at 2.5 seconds of drawing at a time. Under 25 pictures a second
  // (40 ms each) the hall first draws fewer pixels; if the next 2.5 seconds are no better, it stops.
  // A browser that holds every page at 30 pictures a second (33 ms, as phones do to save power) is not "slow".
  const guard = { last: 0, time: 0, frames: 0, eased: false };
  function tick(now: number) {
    if (guard.last) {
      const took = now - guard.last;
      if (took < 1000) {
        guard.time += took;
        guard.frames++;
      }
    }
    guard.last = now;
    if (guard.time >= 2500) {
      const each = guard.time / guard.frames;
      guard.time = 0;
      guard.frames = 0;
      if (each > 40) {
        if (!guard.eased) {
          guard.eased = true;
          renderer.setPixelRatio(1);
          resize();
        } else {
          stop();
          wanted = false;
          onStruggle?.();
          return;
        }
      }
    }
    // ease towards where the scroll and the pointer ask to be, so the walk has weight and never jumps
    view.z += (view.toZ - view.z) * 0.07;
    view.x += (view.toX - view.x) * 0.05;
    view.y += (view.toY - view.y) * 0.05;
    draw();
    frame = running ? requestAnimationFrame(tick) : 0;
  }
  function start() {
    if (running || still || !wanted) return;
    running = true;
    guard.last = 0; // the pause before this is not a slow picture
    frame = requestAnimationFrame(tick);
  }
  function stop() {
    running = false;
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
  }
  const onVisibility = () => (document.hidden ? stop() : start());
  const onResize = () => {
    resize();
    readScroll();
    if (!running) draw(); // a resized canvas is empty until it is drawn again
  };

  resize();
  if (!still) {
    readScroll();
    view.z = view.toZ;
    window.addEventListener("scroll", readScroll, { passive: true });
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
  }
  window.addEventListener("resize", onResize);
  draw(); // one picture, so there is something to show; after that the hall rests until it is told to run

  return {
    setRunning(on) {
      wanted = on;
      if (on) start();
      else stop();
    },
    settle() {
      if (!still) {
        readScroll();
        view.z = view.toZ;
      }
      draw();
    },
    dispose() {
      stop();
      window.removeEventListener("scroll", readScroll);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      disposables.forEach((thing) => thing.dispose());
      renderer.dispose();
      canvas.remove();
    },
  };
}
