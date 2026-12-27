// Inner pages: Games, Films and Me stay in reach all the way down. Where the header wraps (phones), only the row with those links stays.
const top = document.querySelector('.page:not([data-home]) > .top');
if (top) {
  const page = top.parentElement, nav = top.querySelector('nav'), tabs = document.querySelector('.tabs');
  const size = () => {
    const cut = nav.offsetTop > 20 ? nav.offsetTop : 0;
    page.style.setProperty('--cut', -cut + 'px');
    page.style.setProperty('--head', top.offsetHeight - cut + 'px');
    look();
  };
  let tick = 0;
  const look = () => {
    tick = 0;
    page.classList.toggle('scrolled', scrollY > 8);
    if (tabs) page.classList.toggle('docked', tabs.getBoundingClientRect().top <= parseFloat(getComputedStyle(tabs).top) + 1);
  };
  new ResizeObserver(size).observe(top);
  addEventListener('scroll', () => { tick ||= requestAnimationFrame(look); }, { passive: true });
}
