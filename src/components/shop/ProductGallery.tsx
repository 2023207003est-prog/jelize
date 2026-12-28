'use client';
import Image from 'next/image';
import { useState } from 'react';

export function ProductGallery({ images, name }: { images: string[]; name: string }) {
  const [i, setI] = useState(0);
  return (
    <div className="flex flex-col-reverse gap-4 md:flex-row">
      <div className="flex gap-3 md:flex-col">
        {images.map((src, k) => (
          <button key={src} onClick={() => setI(k)} aria-label={`Ver imagen ${k + 1}`} className={`relative h-24 w-20 overflow-hidden rounded-2xl border-2 transition ${i === k ? 'border-espresso' : 'border-transparent opacity-70 hover:opacity-100'}`}>
            <Image src={src} alt="" fill sizes="80px" className="object-cover" />
          </button>
        ))}
      </div>
      <div className="relative aspect-[4/5] flex-1 overflow-hidden rounded-[36px] bg-cream">
        {images.map((src, k) => <Image key={src} src={src} alt={k === 0 ? name : `${name}, textura`} fill priority={k === 0} sizes="(min-width: 1024px) 45vw, 100vw" className={`object-cover transition duration-700 ${i === k ? 'opacity-100' : 'opacity-0'}`} />)}
      </div>
    </div>
  );
}
