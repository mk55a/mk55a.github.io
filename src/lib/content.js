import { getCollection } from 'astro:content';

export async function getProjects() {
  const projects = await getCollection('projects');
  return projects.sort((a, b) => a.data.order - b.data.order);
}

// Drafts show in `npm run dev` so you can preview them, never in the built site.
export async function getPosts() {
  const posts = await getCollection('devlog', ({ data }) => import.meta.env.DEV || !data.draft);
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export const formatDate = (d) =>
  d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

// Films and writing for /films. Drafts show in `npm run dev` only, like devlog posts.
export async function getFilms() {
  const all = await getCollection('films', ({ data }) => import.meta.env.DEV || !data.draft);
  all.sort((a, b) => a.data.order - b.data.order);
  return {
    films: all.filter((f) => f.data.kind === 'film'),
    writing: all.filter((f) => f.data.kind === 'writing'),
  };
}

// Embed URL for the screening player (no-cookie YouTube; Vimeo with tracking off).
export function embedUrl(video) {
  if (!video) return null;
  return video.provider === 'youtube'
    ? `https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0&modestbranding=1`
    : `https://player.vimeo.com/video/${video.id}?autoplay=1&dnt=1&title=0&byline=0`;
}
