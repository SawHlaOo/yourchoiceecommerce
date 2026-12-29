import { useEffect, useState } from 'react';
import { Icon } from './ui';

export default function HairstyleImage({ style, className, imageStyle, sizes, loading = 'lazy' }) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [isOpen]);

  return <>
    <button type="button" aria-label={`View ${style.name} image`} onClick={() => setIsOpen(true)} className="block w-full overflow-hidden text-left focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400">
      <img src={style.imageUrl} alt="" loading={loading} sizes={sizes} className={className} style={imageStyle} />
    </button>
    {isOpen ? <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-3 backdrop-blur-sm sm:p-6" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setIsOpen(false); }}>
      <section role="dialog" aria-modal="true" aria-labelledby={`hairstyle-image-title-${style.id}`} className="relative max-h-full w-full max-w-5xl overflow-auto rounded-2xl bg-white p-3 shadow-2xl dark:bg-slate-900 sm:rounded-3xl sm:p-5">
        <button type="button" autoFocus onClick={() => setIsOpen(false)} aria-label="Close image viewer" className="absolute right-5 top-5 z-10 rounded-full bg-black/70 p-2 text-white transition hover:bg-black focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400">
          <Icon name="close" />
        </button>
        <img src={style.imageUrl} alt={style.imageAlt || style.name} className="mx-auto max-h-[78vh] w-full rounded-xl object-contain sm:rounded-2xl" />
        <div className="px-1 pb-1 pt-3 sm:px-2">
          <h2 id={`hairstyle-image-title-${style.id}`} className="text-lg font-bold text-slate-900 dark:text-white">{style.name}</h2>
          {style.caption ? <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{style.caption}</p> : null}
        </div>
      </section>
    </div> : null}
  </>;
}
