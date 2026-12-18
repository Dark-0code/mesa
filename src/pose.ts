import { entryId } from './observations.ts'
import type { Entry } from './observations.ts'
export type Point = { x: number; y: number; visibility: number }
type Segment = { name: string; points: Point[]; angle: number }
export type Analysis = { segments: Segment[]; entry: Entry }
const names = ['Elbow', 'Knee']
// Angles between two projected limb segments, in image pixels. These are
// screen descriptions only, never measurements of clinical range of motion.
export function angle([a, b, c]: Point[], w: number, h: number) {
  const x = (a.x - b.x) * w,
    y = (a.y - b.y) * h,
    u = (c.x - b.x) * w,
    v = (c.y - b.y) * h
  return Math.round((Math.atan2(Math.abs(x * v - y * u), x * u + y * v) * 180) / Math.PI)
}
const visible = (p: Point) =>
  p && p.visibility >= 0.72 && p.x > 0.005 && p.x < 0.995 && p.y > 0.005 && p.y < 0.995
export function analysePoints(poses: Point[][], w: number, h: number): Analysis {
  if (poses.length > 1)
    throw new Error('More than one person was detected. Try a photo of just one person.')
  const body = poses[0]
  if (!body)
    throw new Error(
      'No clear pose was found. Try a well-lit photo of one person, or use guided questions.',
    )
  const segments: Segment[] = []
  const details: Entry['details'] = []
  const findings: string[] = []
  for (const [group, start] of [11, 23].entries()) {
    const name = names[group]
    const pair: Segment[] = []
    for (const side of [0, 1]) {
      const points = [start, start + 2, start + 4].map((i) => body[i + side])
      if (!points.every(visible)) continue
      const length = (a: Point, b: Point) => Math.hypot((a.x - b.x) * w, (a.y - b.y) * h)
      if (
        Math.min(length(points[0], points[1]), length(points[1], points[2])) <
        Math.max(10, Math.max(w, h) * 0.028)
      )
        continue
      pair.push({ name, points, angle: angle(points, w, h) })
    }
    pair.sort((a, b) => a.points[1].x - b.points[1].x)
    segments.push(...pair)
    if (!pair.length) {
      details.push([name + 's', 'No reliable view of either joint.'])
      continue
    }
    const [l, r] = pair
    const degrees = (v: number) => 'about ' + Math.round(v / 5) * 5 + '°'
    if (!r) {
      details.push([
        name + 's',
        'One visible angle of ' + degrees(l.angle) + '. The other side was unclear.',
      ])
      continue
    }
    // Display heuristics to group obvious visual differences, not clinical cutoffs.
    let finding: string
    if (Math.abs(l.angle - r.angle) >= 25) {
      finding = 'One ' + name.toLowerCase() + ' looks more bent'
    } else if (Math.max(l.angle, r.angle) < 145) {
      finding = 'Both ' + name.toLowerCase() + 's look bent'
    } else {
      finding = name + ' angles look similar'
    }
    findings.push(finding)
    const description = finding.startsWith('One ')
      ? 'The ' +
        name.toLowerCase() +
        ' on the ' +
        (l.angle < r.angle ? 'left' : 'right') +
        ' of the photo looks more bent.'
      : finding + '.'
    details.push([
      name + 's',
      description +
        ' From left to right in the image, ' +
        degrees(l.angle) +
        ' and ' +
        degrees(r.angle) +
        '.',
    ])
  }
  if (!segments.length)
    throw new Error(
      'The elbows and knees were unclear. Include shoulders, wrists, hips and ankles, or use guided questions.',
    )
  details.push([
    'Reading the photo',
    'These are approximate 2D angles. A straight line is 180°. Camera position, clothing and hidden joints can change the result. A photo cannot assess muscle tone or movement over time.',
  ])
  const title =
    findings.find((x) => x.includes('bent')) ??
    (findings.length === 2
      ? 'Similar angles on both sides'
      : findings[0] || 'Partial view of posture')
  return { segments, entry: { id: entryId(), at: Date.now(), method: 'Photo', title, details } }
}
export async function analysePhoto(source: HTMLCanvasElement): Promise<Analysis> {
  const { FilesetResolver, PoseLandmarker } = await import('@mediapipe/tasks-vision')
  const files = await FilesetResolver.forVisionTasks('/wasm')
  const detector = await PoseLandmarker.createFromOptions(files, {
    baseOptions: { modelAssetPath: '/models/pose_landmarker_lite.task', delegate: 'CPU' },
    runningMode: 'IMAGE',
    numPoses: 2,
    minPoseDetectionConfidence: 0.65,
    minPosePresenceConfidence: 0.65,
  })
  try {
    return analysePoints(detector.detect(source).landmarks, source.width, source.height)
  } finally {
    detector.close()
  }
}
