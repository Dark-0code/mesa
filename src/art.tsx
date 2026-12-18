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
export function CameraArt() {
  return (
    <svg viewBox="0 0 190 164" className="action-art" aria-hidden="true">
      <defs>
        <linearGradient id="cam" x2=".22" y2="1">
          <stop stopColor="#a88afb" />
          <stop offset="1" stopColor="#6d44da" />
        </linearGradient>
        <linearGradient id="rim" x2=".6" y2="1">
          <stop stopColor="#fcfaff" />
          <stop offset="1" stopColor="#cfbaff" />
        </linearGradient>
        <linearGradient id="lens" x2=".6" y2="1">
          <stop stopColor="#27195e" />
          <stop offset="1" stopColor="#5130bc" />
        </linearGradient>
      </defs>
      <ellipse cx="97" cy="144" rx="59" ry="6" fill="#6943b8" opacity=".13" />
      <g transform="rotate(-11 92 90)">
        <rect x="44" y="39" width="22" height="14" fill="#5834b3" rx="4" />
        <path fill="#5530b1" d="M72 52l9-18q2-4 9-4h27q7 0 9 5l7 17z" />
        <rect x="29" y="50" width="137" height="84" rx="18" fill="#5633b4" />
        <rect x="25" y="45" width="137" height="84" rx="18" fill="url(#cam)" />
        <path d="M27 69h133" stroke="#fff" opacity=".17" strokeWidth="2" />
        <rect x="40" y="54" width="18" height="9" rx="4" fill="#fff4d6" />
        <circle cx="144" cy="60" r="4.5" fill="#5030a0" />
        <circle cx="99" cy="89" r="37" fill="#513091" />
        <circle cx="95" cy="85" r="36" fill="url(#rim)" />
        <circle cx="95" cy="85" r="28.5" fill="#271b5e" />
        <circle cx="95" cy="85" r="24" fill="url(#lens)" stroke="#8060e2" strokeWidth="2" />
        <circle cx="96" cy="86" r="14" fill="#21144e" />
        <path
          d="M76 85a19 19 0 0119-19"
          stroke="#c9b8ff"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="104" cy="94" r="5" fill="#a78af4" />
      </g>
      <path d="M34 14q1 14 14 15-13 2-14 15-2-13-14-15 12-1 14-15" fill="#9865ef" />
      <path
        d="M151 5q1 11 11 12-10 1-11 12-1-11-11-12 10-1 11-12M24 113q1 10 10 11-9 1-10 11-1-10-10-11 9-1 10-11"
        fill="#ffb330"
      />
    </svg>
  )
}
export function FormArt() {
  return (
    <svg viewBox="0 0 190 164" className="action-art" aria-hidden="true">
      <defs>
        <linearGradient id="pad" x2=".25" y2="1">
          <stop stopColor="#42d9b3" />
          <stop offset="1" stopColor="#13a996" />
        </linearGradient>
      </defs>
      <ellipse cx="97" cy="148" rx="54" ry="6" fill="#14a388" opacity=".14" />
      <g transform="rotate(10 96 86)">
        <rect x="46" y="23" width="98" height="121" rx="14" fill="#098674" />
        <rect x="43" y="20" width="98" height="120" rx="13" fill="url(#pad)" />
        <rect x="53" y="30" width="78" height="99" rx="6" fill="#fcfffe" />
        <path d="M70 30v-5q0-5 5-5h8a9 9 0 0118 0h8q5 0 5 5v5q0 5-5 5H75q-5 0-5-5" fill="#226964" />
        <circle cx="92" cy="19.5" r="3.5" fill="#c6fff1" />
        {[55, 78, 101].map((y) => (
          <g
            key={y}
            transform={'translate(65 ' + y + ')'}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          >
            <rect y="-4" width="12" height="12" rx="3.5" fill="#c4f3e5" />
            <path d="m1 0 4 4 8-9" stroke="#13ab8a" strokeWidth="3.5" />
            <path d="M23 0h30M23 7h19" stroke="#9adccc" strokeWidth="3.6" />
          </g>
        ))}
      </g>
      <g transform="rotate(35 139 94)">
        <path d="M132 54q6-4 14 0v69l-7 15-7-15Z" fill="#ffbe49" />
        <path d="M141 65h5v58h-5" fill="#ed8d25" />
        <path d="M132 123h14l-7 15" fill="#ffdca7" />
        <path d="M136 132h6l-3 6" fill="#352b53" />
        <rect x="132" y="47" width="14" height="13" rx="4" fill="#ff8476" />
        <path d="M132 60h14" stroke="#75719a" strokeWidth="6" />
      </g>
      <path
        d="M33 15q1 11 11 12-10 1-11 12-2-11-12-12 10-1 12-12M157 102q1 13 11 14-10 1-11 14-1-13-11-14 10-1 11-14"
        fill="#1cb79b"
      />
      <path
        d="M25 91q1 11 10 12-9 1-10 12-1-11-10-12 9-1 10-12M158 24q1 9 8 10-7 1-8 10-1-9-8-10 7-1 8-10"
        fill="#ffb032"
      />
    </svg>
  )
}
