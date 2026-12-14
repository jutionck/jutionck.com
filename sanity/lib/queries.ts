import { groq } from 'next-sanity';

export const allPostsQuery = groq`
  *[_type == "post" && defined(slug.current) && slug.current != ""
    && ($category == "" || category == $category)
    && (
      $search == "" ||
      title match $search + "*" ||
      excerpt match $search + "*" ||
      body match $search + "*" ||
      count(tags[@ match ($search + "*")]) > 0
    )
  ] | order(publishedAt desc) {
    _id,
    title,
    "slug": slug.current,
    excerpt,
    publishedAt,
    category,
    tags,
    mainImage,
    readTime
  }
`;

export const latestPostsQuery = groq`
  *[_type == "post" && defined(slug.current) && slug.current != ""] | order(publishedAt desc)[0...3] {
    _id,
    title,
    "slug": slug.current,
    excerpt,
    publishedAt,
    tags,
    mainImage,
    readTime
  }
`;

export const postBySlugQuery = groq`
  *[_type == "post" && defined(slug.current) && slug.current != "" && slug.current == $slug][0] {
    _id,
    _updatedAt,
    title,
    "slug": slug.current,
    excerpt,
    publishedAt,
    tags,
    mainImage,
    readTime,
    body,
    seoTitle,
    seoDescription
  }
`;

export const allPostSlugsQuery = groq`
  *[_type == "post" && defined(slug.current) && slug.current != ""]{ "slug": slug.current }
`;

export const sitemapPostsQuery = groq`
  *[_type == "post" && defined(slug.current) && slug.current != ""]{ _updatedAt, "slug": slug.current }
`;

export const relatedPostsQuery = groq`
  *[_type == "post" && defined(slug.current) && slug.current != "" && slug.current != $slug] | order(publishedAt desc)[0...3] {
    _id,
    title,
    "slug": slug.current,
    excerpt,
    publishedAt,
    mainImage,
    readTime
  }
`;

export const homepageQuery = groq`
  *[_type == "homepage" && _id == "homepage"][0]{blogIndexBadgeText, blogIndexTitle, blogIndexDescription}
`;

export const profileQuery = groq`
  *[_type == "profile" && _id == "profile"][0] {
    ...,
    "socialLinks": socialLinks[defined(platform) && defined(url)],
    "employers": employers[defined(name)]
  }
`;

export const siteSettingsQuery = groq`
  *[_type == "siteSettings" && _id == "siteSettings"][0] {
    title, siteName, logoText, keywords, ogImage, twitterHandle, googleSiteVerification
  }
`;

export const skillNamesQuery = groq`
  *[_type == "skillCategory"].skills[]
`;
