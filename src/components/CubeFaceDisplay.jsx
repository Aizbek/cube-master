import { t } from '@/i18n';
import { useCubeStore } from '@/store/cubeStore';
import { colorMapFor } from '@/lib/orientation';
export const STICKER_HEX = {
    W: '#FFFFFF',
    Y: '#FFD600',
    G: '#00A86B',
    B: '#0051A2',
    O: '#FF5800',
    R: '#C41E3A',
  },
  SWAP_WHITE_YELLOW = {
    W: 'Y',
    Y: 'W',
    R: 'O',
    O: 'R',
    G: 'G',
    B: 'B',
  };
function FaceGrid({ faceColors: e, label: i, colorMap: s }) {
  return (
    <div className="flex flex-col items-center">
      <div className="text-xs text-gray-400 mb-1 font-mono font-bold">{i}</div>
      <div className="grid grid-cols-3 gap-0.5 p-1 bg-black rounded">
        {e.map((r, n) => {
          const o = (s && s[r]) || r;
          return (
            <div
              key={n}
              className="w-6 h-6 rounded-sm"
              style={{
                backgroundColor: STICKER_HEX[o] || '#888',
              }}
            />
          );
        })}
      </div>
    </div>
  );
}
// swapWhiteYellow is set by the Academy lessons; everywhere else the bottom-colour setting applies.
function CubeFaceDisplay({ cubeState: e, compact: i = false, swapWhiteYellow: sw }) {
  const bottomColor = useCubeStore((st) => st.bottomColor),
    s = sw === undefined ? colorMapFor(bottomColor) : sw ? SWAP_WHITE_YELLOW : null;
  const { state: r } = e;
  return i ? (
    <div className="flex flex-col items-center gap-1">
      <FaceGrid faceColors={r[0]} label="U" colorMap={s} />
      <div className="flex gap-1">
        <FaceGrid faceColors={r[5]} label="L" colorMap={s} />
        <FaceGrid faceColors={r[2]} label="F" colorMap={s} />
        <FaceGrid faceColors={r[4]} label="R" colorMap={s} />
        <FaceGrid faceColors={r[3]} label="B" colorMap={s} />
      </div>
      <FaceGrid faceColors={r[1]} label="D" colorMap={s} />
    </div>
  ) : (
    <div className="flex flex-col items-center gap-2">
      <div className="flex justify-center">
        <FaceGrid faceColors={r[0]} label={t('Yuqori (U)')} colorMap={s} />
      </div>
      <div className="flex gap-2">
        <FaceGrid faceColors={r[5]} label={t('Chap (L)')} colorMap={s} />
        <FaceGrid faceColors={r[2]} label={t('Old (F)')} colorMap={s} />
        <FaceGrid faceColors={r[4]} label={t("O'ng (R)")} colorMap={s} />
        <FaceGrid faceColors={r[3]} label={t('Orqa (B)')} colorMap={s} />
      </div>
      <div className="flex justify-center">
        <FaceGrid faceColors={r[1]} label={t('Pastki (D)')} colorMap={s} />
      </div>
    </div>
  );
}
export default CubeFaceDisplay;
