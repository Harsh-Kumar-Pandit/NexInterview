export default function BrandMark({ size = 28 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect
        x="1.5"
        y="1.5"
        width="29"
        height="29"
        rx="7"
        fill="#1B1B18"
        stroke="#302F29"
        strokeWidth="1.5"
      />
      <path
        d="M9 22V10L16 18.5L23 10V22"
        stroke="#EAE9E3"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="23" cy="10" r="2.2" fill="#9A87E8" />
      <circle cx="9" cy="22" r="1.8" fill="#C49A65" />
    </svg>
  );
}
