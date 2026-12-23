// The Films page's opening: runs the timecode beside the playhead, and takes the timeline away when it is through.
// The CSS in films.astro does the drawing.
const root = document.documentElement;
const cut = document.querySelector('.cut');

if (root.classList.contains('cutting')) {
  const code = cut.querySelector('.code');
  const FPS = 24;
  const LENGTH = 107 * FPS; // frames on this timeline
  const two = (n) => String(n).padStart(2, '0');
  const tick = () => {
    if (!root.classList.contains('cutting')) return;
    const f = Math.round((parseFloat(getComputedStyle(cut).getPropertyValue('--cut')) || 0) / 100 * LENGTH);
    code.textContent = `00:${two(Math.floor(f / FPS / 60))}:${two(Math.floor(f / FPS) % 60)}:${two(f % FPS)}`;
    requestAnimationFrame(tick);
  };
  tick();
  cut.addEventListener('animationend', (e) => {
    if (e.target !== cut) return;
    // the letterbox on the first film is still opening
    setTimeout(() => {
      root.classList.remove('cutting');
      dispatchEvent(new Event('page-loaded'));
    }, 700);
  });
}
