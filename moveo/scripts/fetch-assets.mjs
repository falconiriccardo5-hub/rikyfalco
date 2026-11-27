// Prepara i file pesanti che non stanno nel repository:
// - il motore WebAssembly di MediaPipe (copiato da node_modules)
// - il modello di riconoscimento della posa (scaricato da Google una volta sola)
import { mkdir, copyFile, stat, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const wasmSrc = join(root, 'node_modules/@mediapipe/tasks-vision/wasm');
const wasmDst = join(root, 'public/wasm');
const modelDst = join(root, 'public/models/pose_landmarker_full.task');
const MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/latest/pose_landmarker_full.task';

await mkdir(wasmDst, { recursive: true });
for (const f of ['vision_wasm_internal.js', 'vision_wasm_internal.wasm']) {
  await copyFile(join(wasmSrc, f), join(wasmDst, f));
}

const exists = await stat(modelDst).then((s) => s.size > 1_000_000, () => false);
if (!exists) {
  await mkdir(dirname(modelDst), { recursive: true });
  const res = await fetch(MODEL_URL);
  if (!res.ok) throw new Error(`Download del modello fallito: ${res.status}`);
  await writeFile(modelDst, Buffer.from(await res.arrayBuffer()));
}
console.log('Modello e motore MediaPipe pronti.');
