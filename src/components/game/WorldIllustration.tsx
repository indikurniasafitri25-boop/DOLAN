import { WorldId } from '../../game/types';

interface WorldIllustrationProps {
  worldId: WorldId;
  className?: string;
}

/**
 * Ilustrasi lanskap dunia 3D bergaya petualangan berkualitas tinggi untuk setiap kartu World Map.
 */
export function WorldIllustration({ worldId, className = '' }: WorldIllustrationProps) {
  if (worldId === 'ancient-canyon') {
    return (
      <svg
        viewBox="0 0 640 320"
        preserveAspectRatio="xMidYMid slice"
        className={className}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="ac-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#9A3412" />
            <stop offset="55%" stopColor="#EA580C" />
            <stop offset="100%" stopColor="#FDE68A" />
          </linearGradient>
          <radialGradient id="ac-sun" cx="50%" cy="52%" r="32%">
            <stop offset="0%" stopColor="#FEF08A" stopOpacity="1" />
            <stop offset="55%" stopColor="#F59E0B" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#EA580C" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="640" height="320" fill="url(#ac-sky)" />
        <circle cx="320" cy="155" r="110" fill="url(#ac-sun)" />
        <circle cx="320" cy="155" r="34" fill="#FEF9C3" />

        {/* Tebing gurun kejauhan */}
        <path d="M0 190 L95 110 L185 135 L250 175 L0 230 Z" fill="#9A3412" />
        <path d="M640 190 L530 100 L435 130 L380 175 L640 230 Z" fill="#7C2D12" />
        {/* Tebing ngarai depan */}
        <path d="M0 320 L0 140 L75 150 L155 245 L210 320 Z" fill="#6C230D" />
        <path d="M640 320 L640 130 L555 145 L475 245 L425 320 Z" fill="#5A1D0A" />

        {/* Reruntuhan bangunan kuno */}
        <rect x="108" y="135" width="14" height="58" rx="2" fill="#B45309" />
        <rect x="134" y="148" width="14" height="45" rx="2" fill="#92400E" />
        <rect x="102" y="128" width="52" height="10" rx="2" fill="#D97706" />

        {/* Sungai & Jembatan kayu kuno */}
        <path d="M210 320 L275 195 L365 195 L430 320 Z" fill="#0EA5E9" opacity="0.85" />
        <path d="M245 262 L395 262 L385 242 L255 242 Z" fill="#78350F" />
        <line x1="252" y1="242" x2="252" y2="262" stroke="#F59E0B" strokeWidth="3" />
        <line x1="388" y1="242" x2="388" y2="262" stroke="#F59E0B" strokeWidth="3" />
      </svg>
    );
  }

  if (worldId === 'frozen-kingdom') {
    return (
      <svg
        viewBox="0 0 640 320"
        preserveAspectRatio="xMidYMid slice"
        className={className}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="fk-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0C4A6E" />
            <stop offset="60%" stopColor="#0284C7" />
            <stop offset="100%" stopColor="#BAE6FD" />
          </linearGradient>
        </defs>
        <rect width="640" height="320" fill="url(#fk-sky)" />

        {/* Pegunungan bersalju */}
        <path d="M0 240 L110 100 L220 220 L340 85 L470 215 L575 105 L640 190 L640 320 L0 320 Z" fill="#38BDF8" opacity="0.55" />
        <path d="M80 240 L190 120 L300 240 Z" fill="#E0F2FE" />
        <path d="M350 240 L470 115 L590 240 Z" fill="#BAE6FD" />

        {/* Kastil es */}
        <rect x="285" y="120" width="70" height="90" fill="#7DD3FC" />
        <polygon points="282,120 300,72 318,120" fill="#E0F2FE" />
        <polygon points="322,120 340,72 358,120" fill="#E0F2FE" />
        <polygon points="303,115 320,55 337,115" fill="#F0F9FF" />

        {/* Danau beku */}
        <path d="M0 230 L640 230 L640 320 L0 320 Z" fill="#E0F2FE" />
        <path d="M180 320 L270 230 L370 230 L460 320 Z" fill="#7DD3FC" opacity="0.7" />

        {/* Pohon bersalju */}
        <polygon points="65,245 90,175 115,245" fill="#F0F9FF" />
        <polygon points="525,245 552,168 580,245" fill="#F0F9FF" />

        {/* Salju turun */}
        {[
          [90, 60], [160, 120], [230, 45], [410, 75], [490, 130], [560, 50], [310, 160], [140, 200],
        ].map(([cx, cy], idx) => (
          <circle key={idx} cx={cx} cy={cy} r="3.5" fill="#FFFFFF" opacity="0.85" />
        ))}
      </svg>
    );
  }

  if (worldId === 'enchanted-forest') {
    return (
      <svg
        viewBox="0 0 640 320"
        preserveAspectRatio="xMidYMid slice"
        className={className}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="ef-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#022C22" />
            <stop offset="65%" stopColor="#065F46" />
            <stop offset="100%" stopColor="#34D399" />
          </linearGradient>
        </defs>
        <rect width="640" height="320" fill="url(#ef-sky)" />

        {/* Sinar cahaya magis */}
        <polygon points="240,0 320,0 410,320 190,320" fill="#6EE7B7" opacity="0.16" />

        {/* Pohon raksasa */}
        <rect x="40" y="60" width="44" height="260" fill="#3F2316" />
        <circle cx="62" cy="65" r="78" fill="#047857" />
        <rect x="540" y="50" width="48" height="270" fill="#3F2316" />
        <circle cx="564" cy="58" r="82" fill="#059669" />

        {/* Sungai jernih & jembatan kayu */}
        <path d="M0 245 L640 245 L640 320 L0 320 Z" fill="#064E3B" />
        <path d="M210 320 L275 245 L365 245 L430 320 Z" fill="#38BDF8" opacity="0.78" />
        <rect x="242" y="268" width="156" height="16" rx="4" fill="#78350F" />

        {/* Jamur bercahaya */}
        <rect x="132" y="218" width="14" height="38" rx="4" fill="#FEF3C7" />
        <path d="M106 222 Q139 175 172 222 Z" fill="#22D3EE" />
        <rect x="486" y="212" width="16" height="44" rx="4" fill="#FEF3C7" />
        <path d="M454 216 Q494 166 534 216 Z" fill="#F472B6" />

        {/* Kunang-kunang magis */}
        {[
          [200, 140], [310, 110], [410, 160], [270, 200], [375, 195],
        ].map(([cx, cy], idx) => (
          <circle key={idx} cx={cx} cy={cy} r="4.5" fill="#A7F3D0" opacity="0.9" />
        ))}
      </svg>
    );
  }

  if (worldId === 'lava-kingdom') {
    return (
      <svg
        viewBox="0 0 640 320"
        preserveAspectRatio="xMidYMid slice"
        className={className}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="lk-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1C0A0A" />
            <stop offset="55%" stopColor="#7C2D12" />
            <stop offset="100%" stopColor="#EA580C" />
          </linearGradient>
        </defs>
        <rect width="640" height="320" fill="url(#lk-sky)" />

        {/* Gunung berapi besar */}
        <path d="M160 250 L285 75 L355 75 L480 250 Z" fill="#292524" />
        <ellipse cx="320" cy="76" rx="35" ry="9" fill="#F97316" />

        {/* Sungai lava bercahaya & jembatan batu */}
        <path d="M0 240 L640 240 L640 320 L0 320 Z" fill="#1C1917" />
        <path d="M200 320 L270 240 L370 240 L440 320 Z" fill="#F97316" />
        <path d="M225 320 L282 240 L358 240 L415 320 Z" fill="#FBBF24" opacity="0.85" />
        <rect x="235" y="264" width="170" height="22" rx="4" fill="#44403C" />

        {/* Bebatuan panas & percikan api */}
        <polygon points="40,260 95,180 155,260" fill="#1C1917" />
        <polygon points="490,265 550,175 610,265" fill="#1C1917" />
        {[
          [295, 50], [338, 42], [312, 28], [180, 170], [450, 165],
        ].map(([cx, cy], idx) => (
          <circle key={idx} cx={cx} cy={cy} r="4" fill="#FDE047" />
        ))}
      </svg>
    );
  }

  // Rainy Mountain Adventure
  return (
    <svg
      viewBox="0 0 640 320"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="rm-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0F172A" />
          <stop offset="60%" stopColor="#334155" />
          <stop offset="100%" stopColor="#64748B" />
        </linearGradient>
      </defs>
      <rect width="640" height="320" fill="url(#rm-sky)" />

      {/* Awan gelap & petir */}
      <ellipse cx="180" cy="48" rx="130" ry="34" fill="#1E293B" />
      <ellipse cx="430" cy="42" rx="150" ry="38" fill="#1E293B" />
      <polyline
        points="455,48 438,96 462,96 435,152"
        fill="none"
        stroke="#BAE6FD"
        strokeWidth="4"
      />

      {/* Pegunungan tinggi berkabut */}
      <path d="M0 240 L140 92 L265 210 L395 82 L530 205 L640 120 L640 320 L0 320 Z" fill="#1E293B" />
      <rect x="0" y="175" width="640" height="55" fill="#94A3B8" opacity="0.22" />

      {/* Air terjun di tebing kanan */}
      <rect x="465" y="128" width="46" height="125" fill="#7DD3FC" opacity="0.88" />
      <ellipse cx="488" cy="252" rx="45" ry="12" fill="#E0F2FE" opacity="0.7" />

      {/* Hutan pinus & jalan berbatu basah */}
      <polygon points="55,248 82,175 108,248" fill="#065F46" />
      <polygon points="105,252 132,185 158,252" fill="#047857" />
      <path d="M210 320 L275 235 L365 235 L430 320 Z" fill="#334155" />
      <ellipse cx="320" cy="278" rx="34" ry="8" fill="#38BDF8" opacity="0.5" />

      {/* Hujan deras */}
      {[
        [80, 70], [140, 110], [220, 60], [300, 120], [370, 80], [540, 90], [590, 140],
      ].map(([x, y], idx) => (
        <line
          key={idx}
          x1={x}
          y1={y}
          x2={x - 12}
          y2={y + 34}
          stroke="#BAE6FD"
          strokeWidth="2.5"
          opacity="0.75"
        />
      ))}
    </svg>
  );
}
