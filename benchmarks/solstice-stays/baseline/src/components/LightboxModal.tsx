import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { GalleryScene } from '../types';
import { PropertyScene } from './PropertyScene';

interface LightboxModalProps {
  open: boolean;
  title: string;
  scenes: GalleryScene[];
  activeIndex: number;
  onChangeIndex: (nextIndex: number) => void;
  onClose: () => void;
}

export function LightboxModal({
  open,
  title,
  scenes,
  activeIndex,
  onChangeIndex,
  onClose,
}: LightboxModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') {
        onChangeIndex((activeIndex - 1 + scenes.length) % scenes.length);
      }
      if (e.key === 'ArrowRight') {
        onChangeIndex((activeIndex + 1) % scenes.length);
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKey);
    };
  }, [open, activeIndex, scenes.length, onChangeIndex, onClose]);

  if (!open || scenes.length === 0) return null;

  const scene = scenes[activeIndex] ?? scenes[0];
  if (!scene) return null;

  return (
    <div
      className="lightbox-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`${title} image gallery`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="lightbox-topbar">
        <span className="lightbox-counter">
          {activeIndex + 1} / {scenes.length} · <strong>{scene.label}</strong>
        </span>
        <button
          type="button"
          className="lightbox-close-btn"
          onClick={onClose}
          aria-label="Close gallery"
        >
          <X size={22} />
        </button>
      </div>

      <div className="lightbox-stage">
        <button
          type="button"
          className="lightbox-nav-btn"
          onClick={() => onChangeIndex((activeIndex - 1 + scenes.length) % scenes.length)}
          aria-label="Previous image"
        >
          <ChevronLeft size={26} />
        </button>

        <figure className="lightbox-figure">
          <div className="lightbox-scene-frame">
            <PropertyScene
              archetype={scene.archetype}
              mood={scene.mood}
              variant={scene.variant}
              title={title}
            />
          </div>
          <figcaption>{scene.caption}</figcaption>
        </figure>

        <button
          type="button"
          className="lightbox-nav-btn"
          onClick={() => onChangeIndex((activeIndex + 1) % scenes.length)}
          aria-label="Next image"
        >
          <ChevronRight size={26} />
        </button>
      </div>

      <div className="lightbox-thumbs" role="tablist" aria-label="Gallery thumbnails">
        {scenes.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={idx === activeIndex}
            className={`lightbox-thumb ${idx === activeIndex ? 'is-active' : ''}`}
            onClick={() => onChangeIndex(idx)}
            aria-label={`View ${item.label}`}
          >
            <PropertyScene
              archetype={item.archetype}
              mood={item.mood}
              variant={item.variant}
              title={item.label}
            />
          </button>
        ))}
      </div>
    </div>
  );
}
