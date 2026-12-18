export function Brand() {
  return (
    <a href="#/" className="brand" aria-label="Mesa home">
      <svg viewBox="0 0 54 54" aria-hidden="true">
        <circle cx="24" cy="9.8" r="6.8" fill="#ffac39" />
        <path
          d="M1 19c5-5 16-1 23 3C32 12 47 6 52 8c2 6-14 18-18 25-2 4-3 11-5 18-10-1-9-13-14-19C10 28 1 24 1 19"
          fill="#6942d7"
        />
        <path d="M7 48c-2-7 4-12 9-12 2 6-2 12-9 12" fill="#19b99d" />
      </svg>
      Mesa
    </a>
  )
}

// Microsoft Fluent Emoji, MIT. See public/THIRD_PARTY_NOTICES.txt.
export function CameraArt() {
  return <img className="action-art" src="/camera.png" alt="" />
}
export function FormArt() {
  return <img className="action-art" src="/clipboard.png" alt="" />
}
