import { createImageUrlBuilder } from '@sanity/image-url';
import type { Image } from 'sanity';

import { dataset, projectId } from '../env';

const imageBuilder = createImageUrlBuilder({ projectId, dataset });

export function urlFor(source: Image) {
  return imageBuilder.image(source);
}

export function postImageUrl(source: Image | null | undefined, width: number) {
  return source?.asset
    ? urlFor(source).width(width).height((width * 9) / 16).url()
    : '/placeholder.jpg';
}
