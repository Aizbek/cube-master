import { t } from '@/i18n';
const STICKER_HEX = {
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
function FaceGrid({ faceColors: e, label: i, swapWhiteYellow: s }) {
  return (
    <div className="flex flex-col items-center">
      <div className="text-xs text-gray-400 mb-1 font-mono font-bold">{i}</div>
      <div className="grid grid-cols-3 gap-0.5 p-1 bg-black rounded">
        {e.map((r, n) => {
          const o = (s && SWAP_WHITE_YELLOW[r]) || r;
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
function CubeFaceDisplay({ cubeState: e, compact: i = false, swapWhiteYellow: s = false }) {
  const { state: r } = e;
  return i ? (
    <div className="flex flex-col items-center gap-1">
      <FaceGrid faceColors={r[0]} label="U" swapWhiteYellow={s} />
      <div className="flex gap-1">
        <FaceGrid faceColors={r[5]} label="L" swapWhiteYellow={s} />
        <FaceGrid faceColors={r[2]} label="F" swapWhiteYellow={s} />
        <FaceGrid faceColors={r[4]} label="R" swapWhiteYellow={s} />
        <FaceGrid faceColors={r[3]} label="B" swapWhiteYellow={s} />
      </div>
      <FaceGrid faceColors={r[1]} label="D" swapWhiteYellow={s} />
    </div>
  ) : (
    <div className="flex flex-col items-center gap-2">
      <div className="flex justify-center">
        <FaceGrid faceColors={r[0]} label={t('Yuqori (U)')} swapWhiteYellow={s} />
      </div>
      <div className="flex gap-2">
        <FaceGrid faceColors={r[5]} label={t('Chap (L)')} swapWhiteYellow={s} />
        <FaceGrid faceColors={r[2]} label={t('Old (F)')} swapWhiteYellow={s} />
        <FaceGrid faceColors={r[4]} label={t("O'ng (R)")} swapWhiteYellow={s} />
        <FaceGrid faceColors={r[3]} label={t('Orqa (B)')} swapWhiteYellow={s} />
      </div>
      <div className="flex justify-center">
        <FaceGrid faceColors={r[1]} label={t('Pastki (D)')} swapWhiteYellow={s} />
      </div>
    </div>
  );
}
export default CubeFaceDisplay;
