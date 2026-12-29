// Same shield logo as the home page (navy shield, amber "AA").
export default function BrandLogo({ size = 40, inverted = false }: { size?: number; inverted?: boolean }) {
  const fill = inverted ? "#f59e0b" : "#0f172a";
  const ink = inverted ? "#0f172a" : "#f59e0b";
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className="block shrink-0">
      <path d="M20 2 L36 8 V19 C36 29 29.5 35.5 20 38 C10.5 35.5 4 29 4 19 V8 Z" fill={fill} stroke={ink} strokeWidth="1.5" />
      <text x="20" y="24.5" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="800" fontSize="13" fill={ink}>
        AA
      </text>
    </svg>
  );
}
