export function Orbit() {
  return (
    <svg className="orbit" aria-hidden="true" viewBox="0 0 900 775" fill="none">
      <ellipse
        cx="450"
        cy="385"
        rx="443"
        ry="204"
        stroke="currentColor"
        strokeOpacity=".16"
        transform="rotate(-27 450 385)"
      />
      <ellipse
        cx="450"
        cy="385"
        rx="430"
        ry="201"
        stroke="currentColor"
        strokeOpacity=".08"
        strokeDasharray="3 8"
        transform="rotate(-30 450 385)"
      />
      {[
        [92, 510, 10],
        [415, 45, 6],
        [762, 286, 12],
        [590, 691, 8],
        [826, 458, 5],
        [253, 96, 5],
      ].map(([x, y, r], i) => (
        <path
          key={i}
          transform={`translate(${x} ${y}) scale(${r / 10})`}
          fill="currentColor"
          d="M0 -13Q1 -1 11 0Q1 1 0 13Q-1 1 -11 0Q-1 -1 0 -13"
        />
      ))}
    </svg>
  );
}
