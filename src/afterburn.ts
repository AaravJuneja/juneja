// Direct source imports, because the bundled 'three' entry nearly doubles this chunk.
import { PerspectiveCamera } from 'three/src/cameras/PerspectiveCamera.js';
import { smoothstep } from 'three/src/math/MathUtils.js';
import { Vector3 } from 'three/src/math/Vector3.js';

// A unit distance gives a 1:1 projection in the SVG's coordinate system.
const camera = new PerspectiveCamera(90, 1, .01, 10);
const point = new Vector3();
const bolt = { x: 590, y: 144 };
let frame: number;

export function play(poster: SVGSVGElement, dusk: boolean) {
  const clock = getComputedStyle(poster.querySelector('.trails')!);
  const progress = () => parseFloat(clock.getPropertyValue('--sprint'));
  const end = Number(dusk);
  cancelAnimationFrame(frame);
  poster.classList.add('depth', 'flying');
  const planes = Array.from(poster.querySelectorAll<SVGUseElement>('.echo'), (layer) => {
    const outgoing = layer.parentElement!.classList.contains('noon');
    const index = parseInt(layer.style.getPropertyValue('--i')) || 0;
    const gap = parseFloat(layer.style.getPropertyValue('--gap')) || 0;
    return { layer, outgoing, index, gap };
  });

  function draw() {
    const t = progress();
    if (!Number.isFinite(t) || t === end) {
      for (const { layer } of planes) layer.style.removeProperty('transform');
      poster.classList.remove('flying');
      // Restore the flat transitions after the SVG has settled at its endpoint.
      frame = requestAnimationFrame(() => poster.classList.remove('depth'));
      return;
    }

    const gather = smoothstep(t, 0, .32);
    const spread = smoothstep(t, .55, 1);
    const focusX = bolt.x + 75 * Math.sin(Math.PI * t);
    camera.position.z = 1 - 1.8 * smoothstep(t, 0, .68) - 2 * spread;
    camera.updateMatrixWorld();

    for (const { layer, outgoing, index, gap } of planes) {
      const z = outgoing ? -.095 * index * gather : -3.8;
      if (camera.position.z - z <= camera.near) {
        layer.style.transform = 'scale(0)';
        continue;
      }
      // Project each plane's offset and scale about the opening in the cat.
      const scale = point.set(1, 0, z).project(camera).x;
      const fan = outgoing ? 1 - gather : spread;
      point.set(-gap * fan, 19 * index * fan, z).project(camera);
      const x = focusX + point.x - bolt.x * scale;
      const y = bolt.y - point.y - bolt.y * scale;
      layer.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
    }
    frame = requestAnimationFrame(draw);
  }

  draw();
}
