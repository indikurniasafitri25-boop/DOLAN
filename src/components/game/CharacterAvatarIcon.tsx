import { CHARACTER_MAP } from '../../game/characters';
import { CharacterId } from '../../game/types';

interface CharacterAvatarIconProps {
  characterId: CharacterId;
  isVictory?: boolean;
}

/**
 * Avatar ikon kartun 3D-style untuk karakter yang dipilih pada layar hasil permainan.
 */
export function CharacterAvatarIcon({
  characterId,
  isVictory = false,
}: CharacterAvatarIconProps) {
  const char = CHARACTER_MAP[characterId] ?? CHARACTER_MAP.bahlil;
  const isFemale = characterId === 'puan' || characterId === 'megawati';
  const hasPeci =
    characterId === 'teddy' || characterId === 'jokowi' || characterId === 'prabowo';
  const skinColor =
    characterId === 'bahlil'
      ? '#D9A077'
      : characterId === 'jokowi'
      ? '#DBA47D'
      : characterId === 'teddy'
      ? '#ECC1A1'
      : characterId === 'prabowo'
      ? '#E6B796'
      : '#F3CCB0';

  return (
    <div
      className={`w-16 h-16 mx-auto rounded-2xl overflow-hidden flex items-center justify-center shadow-lg border-2 ${
        isVictory
          ? 'bg-gradient-to-br from-amber-400 to-orange-500 border-amber-200'
          : 'bg-gradient-to-br from-rose-500 to-red-700 border-rose-300'
      }`}
      aria-label={`Avatar ${char.name}`}
    >
      <svg viewBox="0 0 64 64" className="w-full h-full">
        {/* Sanggul belakang untuk tokoh perempuan */}
        {isFemale && <circle cx="32" cy="24" r="16" fill="#18181B" />}

        {/* Bahu & Pakaian sesuai karakter */}
        <path d="M12 64 C14 48, 50 48, 52 64 Z" fill={char.primaryColor} />
        {!isFemale ? (
          <>
            <polygon points="27,50 37,50 32,60" fill="#FFFFFF" />
            <polygon points="30,52 34,52 32,63" fill={char.accentColor} />
          </>
        ) : (
          <path d="M20 50 L27 64 L32 64 L25 50 Z" fill={char.accentColor} />
        )}

        {/* Leher */}
        <rect x="28" y="42" width="8" height="9" rx="3" fill={skinColor} />

        {/* Telinga & Anting mutiara */}
        <circle cx="19" cy="30" r="4" fill={skinColor} />
        <circle cx="45" cy="30" r="4" fill={skinColor} />
        {isFemale && (
          <>
            <circle cx="19" cy="34" r="2" fill="#FFFFFF" />
            <circle cx="45" cy="34" r="2" fill="#FFFFFF" />
          </>
        )}

        {/* Kepala bulat kartun */}
        <ellipse cx="32" cy="29" rx="13.5" ry="14" fill={skinColor} />

        {/* Rambut & Peci */}
        <path
          d={
            characterId === 'bahlil'
              ? 'M20 23 C22 14, 42 14, 44 23 C40 18, 24 18, 20 23 Z'
              : 'M18.5 25 C19 14, 45 14, 45.5 25 C40 19, 24 19, 18.5 25 Z'
          }
          fill="#18181B"
        />
        {hasPeci && <rect x="20" y="9" width="24" height="11" rx="3" fill="#0B0D12" />}

        {/* Mata & Alis */}
        <circle cx="27" cy="29" r="2.2" fill="#0F172A" />
        <circle cx="37" cy="29" r="2.2" fill="#0F172A" />
        <circle cx="27.7" cy="28.3" r="0.7" fill="#FFFFFF" />
        <circle cx="37.7" cy="28.3" r="0.7" fill="#FFFFFF" />

        {/* Kacamata Megawati */}
        {characterId === 'megawati' && (
          <g stroke="#FBBF24" strokeWidth="1.3" fill="none">
            <rect x="23" y="26.5" width="7.5" height="5" rx="2" />
            <rect x="33.5" y="26.5" width="7.5" height="5" rx="2" />
            <line x1="30.5" y1="29" x2="33.5" y2="29" />
          </g>
        )}

        {/* Ekspresi mulut: senyum saat menang, cemberut saat game over */}
        {isVictory ? (
          <path
            d="M27.5 35 Q32 39 36.5 35"
            fill="none"
            stroke="#7C2D12"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        ) : (
          <path
            d="M28 37 Q32 34 36 37"
            fill="none"
            stroke="#7C2D12"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        )}
      </svg>
    </div>
  );
}
