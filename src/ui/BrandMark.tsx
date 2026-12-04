// Marca gravitU (G5): misma geometría que public/icons/app-icon.svg. Decorativa: quien la usa pone el
// nombre accesible en el contenedor.
export default function BrandMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 512 512" aria-hidden="true" focusable="false">
      <rect width="512" height="512" rx="112" fill="#5b1020" />
      <rect x="28" y="28" width="456" height="456" rx="92" fill="#72152b" />
      <g transform="translate(0 20)">
        <path
          d="M216 66v34M256 52v50M296 66v34"
          fill="none"
          stroke="#d7a642"
          strokeLinecap="round"
          strokeWidth="14"
        />
        <circle cx="256" cy="186" r="62" fill="#fff8e8" />
        <path
          d="M256 162V124M278.8 178.6L315 166.8M270.1 205.4L292.4 236.2M241.9 205.4L219.6 236.2M233.2 178.6L197 166.8"
          stroke="#5b1020"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <polygon points="256,162 278.8,178.6 270.1,205.4 241.9,205.4 233.2,178.6" fill="#5b1020" />
        <rect x="84" y="276" width="104" height="104" rx="22" fill="#fff8e8" />
        <rect x="204" y="276" width="104" height="104" rx="22" fill="#d7a642" />
        <rect x="324" y="276" width="104" height="104" rx="22" fill="#fff8e8" />
        <rect x="84" y="400" width="344" height="18" rx="9" fill="#d7a642" />
      </g>
    </svg>
  );
}
