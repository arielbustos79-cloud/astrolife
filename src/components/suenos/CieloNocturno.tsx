const ESTRELLAS = [
  [30, 90, 1.4], [78, 38, 1], [132, 150, 0.9], [210, 60, 1.2], [268, 190, 0.8], [350, 130, 1.1],
  [52, 260, 0.9], [318, 300, 1.3], [180, 360, 0.8], [96, 450, 1.1], [362, 430, 0.9], [240, 520, 1],
  [42, 610, 0.8], [300, 640, 1.2], [150, 700, 0.9],
];

/** Fondo estático del modo sueños: luna creciente y estrellas tenues. */
export function CieloNocturno() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className="pointer-events-none absolute inset-0 -z-10 h-full w-full"
      viewBox="0 0 390 760"
      preserveAspectRatio="xMidYMin slice"
    >
      <path d="M338 84a30 30 0 1 0 22 46 24 24 0 0 1-22-46z" fill="var(--gold)" opacity="0.22" />
      {ESTRELLAS.map(([x, y, r]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="var(--text)" opacity="0.28" />
      ))}
    </svg>
  );
}
