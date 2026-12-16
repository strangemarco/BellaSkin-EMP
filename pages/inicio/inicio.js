/**
 * BellaSkin — Lógica de la página Inicio (Scrollytelling Apple-style del envase 2 en 1)
 */

function initAppleScrollExperience() {
  const track = document.getElementById('experiencia-scroll');
  if (!track) return;

  const jarStage = document.getElementById('jarStage');
  const jarBaseOuter = document.getElementById('jarBaseOuter');
  const jarRefillPod = document.getElementById('jarRefillPod');
  const jarChamberLeft = document.getElementById('jarChamberLeft');
  const jarChamberRight = document.getElementById('jarChamberRight');
  const jarGoldRing = document.getElementById('jarGoldRing');
  const jarLid = document.getElementById('jarLid');
  const spotlight = document.getElementById('jarSpotlight');

  const orbCollagen = document.querySelector('.jar-orb--collagen');
  const orbCoconut = document.querySelector('.jar-orb--coconut');
  const orbVitD = document.querySelector('.jar-orb--vitd');

  const calloutLeft = document.getElementById('calloutLeft');
  const calloutRight = document.getElementById('calloutRight');
  const calloutRefill = document.getElementById('calloutRefill');

  const progressFill = document.getElementById('appleProgressFill');
  const stepCounter = document.getElementById('appleStepCounter');
  const scrollHint = document.getElementById('appleScrollHint');
  const chapters = document.querySelectorAll('.apple-chapter');
  const dotBtns = document.querySelectorAll('[data-stage-jump]');

  document.querySelectorAll('[data-scroll-add]').forEach((btn) => {
    btn.addEventListener('click', () => addToCart(btn.dataset.scrollAdd));
  });

  dotBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.stageJump || 0);
      const midpoints = [0.06, 0.36, 0.62, 0.92];
      const maxDist = Math.max(1, track.offsetHeight - window.innerHeight);
      const trackTop = track.getBoundingClientRect().top + window.scrollY;
      const targetY = trackTop + maxDist * (midpoints[idx] ?? 0);
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    });
  });

  const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
  const rangeProgress = (p, start, end) => clamp((p - start) / (end - start));
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
  const easeInOutCubic = (t) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let targetProgress = prefersReduced ? 0.62 : 0;
  let currentProgress = targetProgress;
  let rafId = null;

  const applyFrame = (p) => {
    const intro = easeOutCubic(rangeProgress(p, 0, 0.24));
    const open = easeInOutCubic(rangeProgress(p, 0.2, 0.5));
    const splitIn = easeInOutCubic(rangeProgress(p, 0.45, 0.68));
    const splitOut = easeInOutCubic(rangeProgress(p, 0.74, 0.88));
    const split = clamp(splitIn - splitOut * 0.85, 0, 1);
    const refill = easeInOutCubic(rangeProgress(p, 0.72, 0.96));

    const stageScale = 0.88 + intro * 0.14 - refill * 0.04;
    if (jarStage) {
      const mobileScale = window.innerWidth < 992 ? 0.82 : 1;
      jarStage.style.transform = `scale(${(stageScale * mobileScale).toFixed(3)})`;
    }

    if (jarLid) {
      const lidY = -open * 100 - refill * 14;
      const lidRot = -open * 8;
      jarLid.style.transform = `translate3d(0, ${lidY.toFixed(1)}px, 0) rotate(${lidRot.toFixed(2)}deg)`;
      jarLid.style.opacity = (1 - refill * 0.35).toFixed(3);
    }

    if (jarGoldRing) {
      const ringY = -open * 50;
      const ringScale = 1 + open * 0.04;
      jarGoldRing.style.transform = `translate3d(0, ${ringY.toFixed(1)}px, 0) scale(${ringScale.toFixed(3)})`;
      jarGoldRing.style.opacity = (1 - refill * 0.45).toFixed(3);
    }

    if (jarChamberLeft) {
      const lx = -split * 42;
      const ly = -split * 36 - refill * 48;
      jarChamberLeft.style.transform = `translate3d(${lx.toFixed(1)}px, ${ly.toFixed(1)}px, 0) rotate(${(-split * 6).toFixed(2)}deg)`;
    }

    if (jarChamberRight) {
      const rx = split * 42;
      const ry = -split * 36 - refill * 48;
      jarChamberRight.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0) rotate(${(split * 6).toFixed(2)}deg)`;
    }

    if (jarRefillPod) jarRefillPod.style.transform = `translate3d(0, ${(-refill * 58).toFixed(1)}px, 0)`;
    if (jarBaseOuter) jarBaseOuter.style.transform = `translate3d(0, ${(refill * 30).toFixed(1)}px, 0)`;
    if (spotlight) spotlight.style.opacity = (0.55 + open * 0.45).toFixed(2);

    const orbVis = clamp(split * 1.25 * (1 - refill * 2.2), 0, 1);
    const orbY = ((1 - orbVis) * 14).toFixed(1);
    const orbScale = (0.85 + orbVis * 0.15).toFixed(3);
    if (orbCollagen) {
      orbCollagen.style.opacity = orbVis.toFixed(3);
      orbCollagen.style.transform = `translate3d(0, ${orbY}px, 0) scale(${orbScale})`;
    }
    if (orbCoconut) {
      orbCoconut.style.opacity = orbVis.toFixed(3);
      orbCoconut.style.transform = `translate3d(0, ${(Number(orbY) - orbVis * 6).toFixed(1)}px, 0) scale(${orbScale})`;
    }
    if (orbVitD) {
      orbVitD.style.opacity = orbVis.toFixed(3);
      orbVitD.style.transform = `translate3d(0, ${orbY}px, 0) scale(${orbScale})`;
    }

    calloutLeft?.classList.toggle('is-visible', split > 0.35);
    calloutRight?.classList.toggle('is-visible', split > 0.35);
    calloutRefill?.classList.toggle('is-visible', refill > 0.46);

    if (progressFill) progressFill.style.width = `${(p * 100).toFixed(1)}%`;
    if (scrollHint) scrollHint.style.opacity = p > 0.12 ? '0' : '1';

    const activeIdx = p < 0.25 ? 0 : p < 0.5 ? 1 : p < 0.75 ? 2 : 3;
    if (stepCounter) stepCounter.textContent = `0${activeIdx + 1} / 04`;
    chapters.forEach((ch, idx) => ch.classList.toggle('is-active', idx === activeIdx));
    dotBtns.forEach((btn, idx) => btn.classList.toggle('is-active', idx === activeIdx));
  };

  if (prefersReduced) {
    applyFrame(0.62);
    return;
  }

  const tick = () => {
    currentProgress += (targetProgress - currentProgress) * 0.14;
    if (Math.abs(targetProgress - currentProgress) < 0.0005) {
      currentProgress = targetProgress;
      applyFrame(currentProgress);
      rafId = null;
      return;
    }
    applyFrame(currentProgress);
    rafId = requestAnimationFrame(tick);
  };

  const updateTarget = () => {
    const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
    targetProgress = clamp(-track.getBoundingClientRect().top / scrollable, 0, 1);
    if (!rafId) rafId = requestAnimationFrame(tick);
  };

  window.addEventListener('scroll', updateTarget, { passive: true });
  window.addEventListener('resize', updateTarget, { passive: true });
  updateTarget();
  applyFrame(currentProgress);
}

document.addEventListener('DOMContentLoaded', () => {
  initAppleScrollExperience();
});
