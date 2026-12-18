import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  Camera,
  Check,
  ChevronRight,
  CircleAlert,
  FlipHorizontal,
  ImagePlus,
  LoaderCircle,
  RefreshCw,
  ScanLine,
  ShieldCheck,
} from 'lucide-react'
import { PageBack, Report, type Storage } from './checkin'
import { analysePhoto, type Analysis } from './pose'
import { emergency } from './observations'
import { CameraArt } from './art'

function makeFrame(image: HTMLVideoElement | HTMLImageElement) {
  const [w, h] =
    image instanceof HTMLVideoElement
      ? [image.videoWidth, image.videoHeight]
      : [image.naturalWidth, image.naturalHeight]
  if (!w || !h) throw new Error('The image is empty.')
  const frame = document.createElement('canvas')
  const scale = Math.min(1, 1280 / Math.max(w, h))
  frame.width = Math.max(1, Math.round(w * scale))
  frame.height = Math.max(1, Math.round(h * scale))
  frame.getContext('2d')!.drawImage(image, 0, 0, frame.width, frame.height)
  return frame
}
function LiveCamera({
  onSnap,
  onFail,
}: {
  onSnap: (frame: HTMLCanvasElement) => void
  onFail: () => void
}) {
  const [front, setFront] = useState(false)
  const [ready, setReady] = useState(false)
  const video = useRef<HTMLVideoElement>(null)
  const failed = useRef(onFail)
  useEffect(() => {
    let stream: MediaStream | undefined
    let closed = false
    const stop = () => stream?.getTracks().forEach((t) => t.stop())
    async function start() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: front ? 'user' : 'environment' },
            width: { ideal: 1280 },
            height: { ideal: 960 },
          },
          audio: false,
        })
        if (closed || !video.current) return stop()
        video.current.srcObject = stream
        await video.current.play()
        if (!closed) setReady(true)
      } catch {
        if (!closed) failed.current()
      }
    }
    function hide() {
      if (document.hidden && stream) {
        closed = true
        stop()
        failed.current()
      }
    }
    document.addEventListener('visibilitychange', hide)
    start()
    return () => {
      closed = true
      stop()
      document.removeEventListener('visibilitychange', hide)
    }
  }, [front])
  return (
    <>
      <h1>Take a photo</h1>
      <p>
        Frame one person, including hands and feet if possible. Keep their usual supports in place.
      </p>
      <video
        ref={video}
        className="viewfinder"
        muted
        autoPlay
        playsInline
        aria-label="Live camera preview"
      />
      <div className="buttons">
        <button
          disabled={!ready}
          className="btn"
          onClick={() => {
            try {
              onSnap(makeFrame(video.current!))
            } catch {
              onFail()
            }
          }}
        >
          <Camera size={20} />
          Capture
        </button>
        <button
          className="btn soft"
          onClick={() => {
            setReady(false)
            setFront(!front)
          }}
        >
          <FlipHorizontal size={19} />
          Switch camera
        </button>
      </div>
    </>
  )
}
type Preview = { frame: HTMLCanvasElement; src: string; example: boolean }
function Frame({ photo, analysis }: { photo: Preview; analysis?: Analysis }) {
  const { width, height } = photo.frame
  return (
    <div className="photo-preview">
      <div
        style={{ width: 'min(100%, ' + width + 'px, ' + Math.round((47 * width) / height) + 'vh)' }}
      >
        <img
          src={photo.src}
          alt={
            photo.example
              ? 'A woman demonstrating Warrior II with arms extended and one knee bent'
              : 'Photo for posture observation'
          }
        />
        {analysis && (
          <svg
            viewBox={'0 0 ' + width + ' ' + height}
            aria-label="Estimated joint locations"
            role="img"
          >
            {analysis.segments.map(({ points }, idx) => (
              <g key={idx}>
                <polyline
                  points={points.map((p) => p.x * width + ',' + p.y * height).join(' ')}
                  fill="none"
                  stroke="#67ffcf"
                  strokeWidth={height / 190}
                  strokeLinejoin="round"
                />
                {points.map(({ x, y }, i) => (
                  <circle
                    key={i}
                    cx={x * width}
                    cy={y * height}
                    r={height / (i === 1 ? 77 : 103)}
                    fill={i === 1 ? '#ffce59' : 'white'}
                    stroke="#392568"
                    strokeWidth={height / 260}
                  />
                ))}
              </g>
            ))}
          </svg>
        )}
      </div>
    </div>
  )
}
export function Photo({ storage }: { storage: Storage }) {
  const [photo, setPhoto] = useState<Preview>()
  const [analysis, setAnalysis] = useState<Analysis>()
  const [camera, setCamera] = useState(false)
  const [consent, setConsent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const gallery = useRef<HTMLInputElement>(null)
  const capture = useRef<HTMLInputElement>(null)
  const seq = useRef(0)
  useEffect(
    () => () => {
      seq.current++
    },
    [],
  )
  useEffect(() => {
    window.scrollTo(0, 0)
    document.querySelector<HTMLElement>('main')?.focus()
  }, [photo, camera, analysis])
  function reset() {
    seq.current++
    setPhoto(undefined)
    setAnalysis(undefined)
    setError('')
    setCamera(false)
    setConsent(false)
    setBusy(false)
    window.scrollTo(0, 0)
  }
  function preview(frame: HTMLCanvasElement, example = false) {
    setCamera(false)
    setError('')
    setPhoto({ frame, src: frame.toDataURL('image/jpeg', 0.91), example })
  }
  async function load(file: File | 'example') {
    setError('')
    if (
      file !== 'example' &&
      (!/^image\/(png|jpe?g|heic|heif|webp|avif)$/i.test(file.type) || file.size > 25 * 1024 * 1024)
    ) {
      setError('Choose a supported photo up to 25 MB. Try JPEG or PNG.')
      return
    }
    const id = ++seq.current
    setBusy(true)
    const src = file === 'example' ? '/warrior-ii.jpg' : URL.createObjectURL(file)
    try {
      const img = new Image()
      img.src = src
      await img.decode()
      if (id === seq.current) preview(makeFrame(img), file === 'example')
    } catch {
      if (id === seq.current)
        setError('This device could not read that image. Try a JPEG or PNG photo.')
    } finally {
      if (file !== 'example') URL.revokeObjectURL(src)
      if (id === seq.current) setBusy(false)
    }
  }
  function select(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) load(file)
    e.target.value = ''
  }
  async function start() {
    if (!photo || (!consent && !photo.example)) return
    const id = ++seq.current
    setBusy(true)
    setError('')
    try {
      const result = await analysePhoto(photo.frame)
      if (id === seq.current) setAnalysis(result)
    } catch (e) {
      const msg = e instanceof Error ? e.message : ''
      if (id === seq.current)
        setError(
          /^(More than one|No clear pose|The elbows)/.test(msg)
            ? msg
            : 'The pose model could not run here. Try reopening Mesa in a recent browser or use guided questions.',
        )
    } finally {
      if (id === seq.current) setBusy(false)
    }
  }
  const alert = error && (
    <div className="urgent" role="alert">
      <CircleAlert size={20} />
      <div>
        {error}
        <br />
        <a className="text-link" href="#/questions">
          Use guided questions <ChevronRight size={17} />
        </a>
      </div>
    </div>
  )
  if (camera)
    return (
      <>
        <PageBack label="Cancel" onBack={reset} />
        <LiveCamera
          onSnap={preview}
          onFail={() => {
            setCamera(false)
            setError(
              'Camera unavailable. Check camera permission or choose a photo from your library.',
            )
          }}
        />
      </>
    )
  if (photo && analysis)
    return (
      <>
        <PageBack label="New photo" onBack={reset} />
        <Report entry={analysis.entry} storage={storage} sample={photo.example}>
          <Frame photo={photo} analysis={analysis} />
          <p className="fineprint">
            Check that the markers line up with the joints. If they look misplaced, discard the
            result and try another photo.
          </p>
        </Report>
      </>
    )
  if (photo)
    return (
      <>
        <PageBack label="Choose another photo" onBack={reset} />
        <div className="heading">
          <h1>{photo.example ? 'Try an example' : 'Check your photo'}</h1>
          <p>
            {photo.example
              ? 'This photo shows a yoga pose. You can try the analysis without copying the pose.'
              : 'Is just one person visible? Choose a different photo if any key joints are hidden.'}
          </p>
        </div>
        <Frame photo={photo} />
        {!photo.example && (
          <label className="consent">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
            />
            <span className="box">{consent && <Check size={16} />}</span>I have permission to
            analyse this photo, including parent or guardian permission for a child.
          </label>
        )}
        {alert}
        <button
          className="btn wide"
          disabled={busy || (!consent && !photo.example)}
          onClick={start}
        >
          {busy ? (
            <>
              <LoaderCircle className="spin" size={21} />
              Checking positions…
            </>
          ) : (
            <>
              <ScanLine size={20} />
              Analyse photo
            </>
          )}
        </button>
        <button className="text-link centered" onClick={reset}>
          <RefreshCw size={17} />
          Discard photo
        </button>
        <div className="privacy-note">
          <ShieldCheck size={18} />
          The image stays on this device and is not saved in Mesa.
        </div>
      </>
    )
  return (
    <>
      <PageBack />
      <div className="heading">
        <h1>Photo analysis</h1>
        <p>
          See an estimate of elbow and knee positions in a single image. A photo cannot diagnose
          cerebral palsy.
        </p>
      </div>
      <div className="tips">
        <CameraArt />
        <ul>
          <li>Include one person in good light.</li>
          <li>Keep hands and feet in view where possible.</li>
          <li>Use a comfortable position and keep usual supports in place.</li>
        </ul>
      </div>
      <p>
        Get permission before taking or choosing a photo. Photos are processed on this device and
        never saved in Mesa.
      </p>
      <input
        hidden
        ref={gallery}
        type="file"
        accept="image/*"
        onChange={select}
        aria-label="Photo library"
      />
      <input
        hidden
        ref={capture}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={select}
        aria-label="Use phone camera"
      />
      {alert}
      <div className="buttons">
        <button
          disabled={busy}
          className="btn"
          onClick={() => {
            if (!navigator.mediaDevices?.getUserMedia) capture.current?.click()
            else {
              setCamera(true)
              setError('')
            }
          }}
        >
          <Camera size={20} />
          Take a photo
        </button>
        <button disabled={busy} className="btn soft" onClick={() => gallery.current?.click()}>
          <ImagePlus size={20} />
          Choose photo
        </button>
      </div>
      <button disabled={busy} className="text-link centered" onClick={() => load('example')}>
        {busy ? 'Preparing photo…' : 'Try an example photo'} <ArrowRight size={18} />
      </button>
      <p className="safety">{emergency}</p>
    </>
  )
}
