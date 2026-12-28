'use client';

import Image, { type ImageProps } from 'next/image';
import { cloudinarySized } from '@/lib/media';

/** next/image, letting Cloudinary do the resizing for its own files. */
export default function Img(props: ImageProps) {
  const cloudinary = typeof props.src === 'string' && props.src.startsWith('https://res.cloudinary.com/');
  return <Image {...props} alt={props.alt} loader={cloudinary ? ({ src, width, quality }) => cloudinarySized(src, width, quality) : undefined} />;
}
