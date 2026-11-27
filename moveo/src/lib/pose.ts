import { FilesetResolver, PoseLandmarker } from '@mediapipe/tasks-vision';

let landmarker: Promise<PoseLandmarker> | null = null;

const base = import.meta.env.BASE_URL;

/** Carica il modello una volta sola (GPU se disponibile, altrimenti CPU). */
export function getLandmarker(): Promise<PoseLandmarker> {
  if (landmarker) return landmarker;
  landmarker = (async () => {
    const fileset = await FilesetResolver.forVisionTasks(`${base}wasm`);
    const make = (delegate: 'GPU' | 'CPU') =>
      PoseLandmarker.createFromOptions(fileset, {
        baseOptions: { modelAssetPath: `${base}models/pose_landmarker_full.task`, delegate },
        runningMode: 'VIDEO',
        numPoses: 1,
        minPoseDetectionConfidence: 0.5,
        minPosePresenceConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });
    try {
      return await make('GPU');
    } catch {
      return await make('CPU');
    }
  })();
  landmarker.catch(() => (landmarker = null));
  return landmarker;
}
