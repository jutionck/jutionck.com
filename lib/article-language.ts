// This Indonesian post has no language field in Sanity.
export function articleLanguage(slug: string) {
  return slug === 'mengapa-saya-mulai-serius-membangun-blog-pribadi'
    ? 'id'
    : 'en';
}
