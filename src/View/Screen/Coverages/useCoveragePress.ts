import { useLongPress } from '../Program/useLongPress';
import type { Coverage } from './coverage_model';
import type { CoveragesController } from './useCoverages';

/**
 * A coverage's press, as «الشبكة البرامجية»: a long press chooses it; while choosing, a tap adds / removes one;
 * otherwise a tap opens its picture or file. The click that follows a long press does nothing else.
 */
export const useCoveragePress = (c: CoveragesController) => {
  const press = useLongPress();
  const choosing = c.selected.length > 0;
  return {
    props: (cv: Coverage) => ({
      ...press.bind(() => { if (!c.selected.includes(cv.id)) c.toggleSelect(cv.id); }),
      onClick: () => {
        if (press.consumed()) return;
        if (choosing) c.toggleSelect(cv.id);
        else c.openCoverage(cv);
      },
      'aria-pressed': choosing ? c.selected.includes(cv.id) : undefined,
    }),
    chosen: (cv: Coverage) => (c.selected.includes(cv.id) ? 'chosen' : ''),
    stop: press.stop,
  };
};
