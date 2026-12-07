// Six swatches: the colour drawn at the bottom of the cube. The choice is saved and applies to every
// cube on the site except the Academy lessons, which set their own.
import { t, lang } from '@/i18n';
import { useCubeStore } from '@/store/cubeStore';
import { BOTTOM_COLORS, colorMapFor, recolorText } from '@/lib/orientation';
import { STICKER_HEX } from '@/components/CubeFaceDisplay';

const NAMES = {
  W: 'Oq',
  Y: 'Sariq',
  G: 'Yashil',
  B: "Ko'k",
  R: 'Qizil',
  O: "To'q sariq",
};

export default function BottomColorPicker({ className = '' }) {
  const bottomColor = useCubeStore((s) => s.bottomColor),
    setBottomColor = useCubeStore((s) => s.setBottomColor);
  const pick = (i) => setBottomColor(BOTTOM_COLORS[(i + BOTTOM_COLORS.length) % BOTTOM_COLORS.length]);
  return (
    <div
      className={`bottom-picker flex items-center gap-2 text-xs text-gray-400 px-3 py-1.5 rounded-full bg-gray-800/40 border border-gray-700/40 ${className}`}
    >
      <span id="bottom-picker-label">{t('Pastdagi rang:')}</span>
      <div role="radiogroup" aria-labelledby="bottom-picker-label" className="flex items-center gap-1.5">
        {BOTTOM_COLORS.map((c, i) => {
          const on = c === bottomColor;
          return (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={on}
              tabIndex={on ? 0 : -1}
              aria-label={t(NAMES[c])}
              title={t(NAMES[c])}
              onClick={() => setBottomColor(c)}
              onKeyDown={(e) => {
                const step = {
                  ArrowRight: 1,
                  ArrowDown: 1,
                  ArrowLeft: -1,
                  ArrowUp: -1,
                }[e.key];
                if (!step) return;
                e.preventDefault();
                pick(i + step);
                const next = e.currentTarget.parentElement.children[(i + step + 6) % 6];
                next && next.focus();
              }}
              className={`bottom-swatch w-5 h-5 border ${on ? 'is-on' : ''}`}
              style={{ backgroundColor: STICKER_HEX[c] }}
            />
          );
        })}
      </div>
    </div>
  );
}

// Hints name the model's colours (white cross, yellow face); this swaps the colour words to what is drawn.
export function useRecolorText() {
  const map = colorMapFor(useCubeStore((s) => s.bottomColor));
  return (text) => recolorText(text, map, lang);
}
