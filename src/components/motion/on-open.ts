// The opening loader leaves by itself, in CSS, after a delay (.page-loader in globals.css).
const leaving = () => {
  const loader = document.querySelector<HTMLElement>(".page-loader");
  const exit = loader?.getAnimations()[0];
  return loader && exit ? { loader, exit, at: Number(exit.effect!.getTiming().delay) } : null;
};

// Runs `play` as the opening loader starts to leave, or at once if there is none. Returns a cleanup.
export function onOpen(play: () => void) {
  const now = leaving();
  if (!now || Number(now.exit.currentTime) >= now.at) {
    play();
    return () => {};
  }
  const { loader } = now;
  const started = (e: AnimationEvent) => {
    if (e.target !== loader) return;
    stop();
    play();
  };
  const stop = () => loader.removeEventListener("animationstart", started);
  loader.addEventListener("animationstart", started);
  return stop;
}

// Sends the loader away early
export function openNow() {
  const now = leaving();
  if (now && Number(now.exit.currentTime) < now.at) now.exit.currentTime = now.at;
}
