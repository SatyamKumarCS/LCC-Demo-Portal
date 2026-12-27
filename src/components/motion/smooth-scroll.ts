import { gsap } from "./gsap";
import { isPaused } from "./paused";

const SETTLE = 105; // milliseconds; higher glides for longer
const LINE = 40;

// Whether something between the pointer and the page can still scroll this way by itself
function scrollsInside(from: EventTarget | null, delta: number) {
  for (let el = from instanceof Element ? from : null; el && el !== document.body; el = el.parentElement) {
    if (el.scrollHeight <= el.clientHeight + 1 || !/auto|scroll/.test(getComputedStyle(el).overflowY)) continue;
    if (delta > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0) return true;
  }
  return false;
}

// Turns the steps of a mouse wheel into one glide. The page still scrolls natively, so keys, touch,
// the scrollbar and links work as usual, and any of them takes over at once.
export function smoothScroll() {
  let target = 0;
  let current = 0;
  let moving = false;

  const stop = () => { moving = false; gsap.ticker.remove(tick); };
  const tick = (_time: number, elapsed: number) => {
    if (Math.abs(scrollY - current) > 3) return stop();
    current += (target - current) * (1 - Math.exp(-Math.min(elapsed, 50) / SETTLE));
    const done = Math.abs(target - current) < 0.5;
    if (done) current = target;
    scrollTo({ top: current, behavior: "instant" });
    if (done) stop();
  };
  const wheel = (e: WheelEvent) => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || isPaused() || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    if (document.querySelector("dialog[open], :popover-open") || scrollsInside(e.target, e.deltaY)) return;
    e.preventDefault();
    if (!moving) {
      target = current = scrollY;
      moving = true;
      gsap.ticker.add(tick);
    }
    const unit = e.deltaMode === 1 ? LINE : e.deltaMode === 2 ? innerHeight : 1;
    target = gsap.utils.clamp(0, document.documentElement.scrollHeight - innerHeight, target + e.deltaY * unit);
  };
  addEventListener("wheel", wheel, { passive: false });
  addEventListener("pointerdown", stop);
  addEventListener("keydown", stop);
  return () => {
    removeEventListener("wheel", wheel);
    removeEventListener("pointerdown", stop);
    removeEventListener("keydown", stop);
    stop();
  };
}
