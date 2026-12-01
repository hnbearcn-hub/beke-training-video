// Reusable frame geometry and motion curves for the approved BEKE video profile.
const clip = (x) => Math.min(1, Math.max(0, x));
const smooth = (x) => x * x * (3 - 2 * x);
const interpolate = (a, b, x) => a + (b - a) * x;

export function timelineBookends(bodyFrames, fps = 30) {
  if (!Number.isInteger(bodyFrames) || bodyFrames < 1 || !Number.isInteger(fps) || fps < 1) {
    throw new RangeError("bodyFrames and fps must be positive integers");
  }
  const bodyStart = fps;
  const outroStart = bodyStart + bodyFrames;
  return {introFrames: fps, bodyStart, outroStart, outroFrames: fps, totalFrames: outroStart + fps};
}

export function counterAt(elapsed, target, decimals = 0) {
  if (!Number.isFinite(target) || !Number.isInteger(decimals) || decimals < 0 || decimals > 6) {
    throw new RangeError("Provide a finite target and an integer decimal count from 0 to 6");
  }
  const progress = clip(elapsed / 1.15);
  const value = target * (1 - (1 - progress) ** 3.1);
  return {
    text: value.toFixed(decimals),
    scale: 1 + 0.041 * Math.sin(Math.PI * clip((elapsed - 1.15) / 0.26)),
    opacity: clip((elapsed + 0.40) / 0.33),
    suffixOpacity: clip((elapsed - 0.83) / 0.31),
  };
}

// Geometry in the 1280x720 CSS coordinate system. At DPR 1.5 capture is 1920x1080.
export function chapterHandoffAt(elapsed, {transitionAt = 1.17, presenterAt = 1.19} = {}) {
  const progress = clip((elapsed - transitionAt) / 0.34);
  const p = smooth(progress);
  const host = smooth(clip((elapsed - presenterAt) / 0.33));
  const reveal = clip((elapsed - 0.09) / 0.28);
  const chapterIn = clip(elapsed / 0.25);
  return {
    chapterVisible: progress < 1,
    chapterTranslatePercent: 100 * (1 - chapterIn) ** 3 + 105 * p,
    brand: {
      left: interpolate(788, 474, p),
      top: interpolate(131, 122, p) + (1 - reveal) * 12,
      side: interpolate(408, 170, p),
      rotation: -4 * (1 - p),
      imageScale: interpolate(1.30, 1.12, p),
      opacity: reveal,
    },
    presenter: {
      opacity: host,
      translateX: 48 * (1 - clip((elapsed - presenterAt) / 0.33)) ** 3,
    },
  };
}

