'use client';

import Image from 'next/image';

export default function ImageCard({ item }: { item: { id: string; title?: string; thumbnailUrl?: string; src?: string } }) {
  const url = item.thumbnailUrl ?? item.src ?? '';
  return (
    <figure className="rounded-xl overflow-hidden border">
      {url ? (
        <Image
          src={url}
          alt={item.title ?? 'image'}
          width={400}
          height={300}
          sizes="(max-width: 768px) 50vw, (max-width: 1200px) 25vw, 250px"
          placeholder="empty"
          style={{ objectFit: 'cover', width: '100%', height: 'auto', aspectRatio: '4/3' }}
        />
      ) : (
        <div className="h-40 w-full bg-gray-100" />
      )}
      {item.title && <figcaption className="p-2 text-sm">{item.title}</figcaption>}
    </figure>
  );
}
