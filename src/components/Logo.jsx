const N2 = "#1a2e44", N3 = "#243b55";
const G = "#00c853", R = "#e53935", B = "#2979ff";

export default function Logo({ size = 44 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120">
      <defs>
        <linearGradient id="logoBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%"   stopColor={N2} />
          <stop offset="100%" stopColor={N3} />
        </linearGradient>
      </defs>
      <rect width="120" height="120" rx="20" fill="url(#logoBg)" />
      <path d="M18 18 Q14 10 22 14 L46 68 L60 88 L48 68 L30 18 Q24 10 18 18Z" fill={R} />
      <path d="M102 18 Q108 10 98 14 L74 68 L60 88 L72 62 L84 78 L94 44 L102 18Z" fill={G} />
      <rect x="44" y="32" width="7" height="22" rx="1.5" fill={B} />
      <line x1="47.5" y1="26" x2="47.5" y2="32" stroke={B} strokeWidth="2.5" />
      <line x1="47.5" y1="54" x2="47.5" y2="60" stroke={B} strokeWidth="2.5" />
      <rect x="56" y="20" width="7" height="28" rx="1.5" fill={B} />
      <line x1="59.5" y1="13" x2="59.5" y2="20" stroke={B} strokeWidth="2.5" />
      <line x1="59.5" y1="48" x2="59.5" y2="55" stroke={B} strokeWidth="2.5" />
      <rect x="68" y="26" width="7" height="22" rx="1.5" fill={B} />
      <line x1="71.5" y1="19" x2="71.5" y2="26" stroke={B} strokeWidth="2.5" />
      <line x1="71.5" y1="48" x2="71.5" y2="55" stroke={B} strokeWidth="2.5" />
      <path d="M57 88 Q60 96 63 88 Q66 82 60 80 Q54 82 57 88Z" fill={G} opacity="0.8" />
    </svg>
  );
}