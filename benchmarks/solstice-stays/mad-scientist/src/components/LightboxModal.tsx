import React, { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { Property } from '../types';
import { useModalFocus } from '../utils/useModalFocus';
import { SceneArtwork } from './artwork/SceneArtwork';

interface LightboxModalProps {
  open: boolean;
  property: Property;
  activeIndex: number;
  onChangeIndex: (index: number) => void;
  onClose: () => void;
}

export const LightboxModal: React.FC<LightboxModalProps> = ({
  open,
  property,
  activeIndex,
  onChangeIndex,
  onClose,
}) => {
  const frames = property.gallery;
  const dialogRef = useModalFocus(open, onClose);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') onChangeIndex((activeIndex + 1) % frames.length);
      if (e.key === 'ArrowLeft') onChangeIndex((activeIndex - 1 + frames.length) % frames.length);
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
    };
  }, [open, activeIndex, frames.length, onChangeIndex]);

  if (!open) return null;

  const scene = frames[activeIndex] ?? frames[0]!;

  return (
    <div
      ref={dialogRef}
      tabIndex={-1}
      className="lightbox-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`${property.title} image gallery`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="lightbox__topbar">
        <span className="lightbox__counter">
          {activeIndex + 1} / {frames.length} — {property.title}
        </span>
        <button
          type="button"
          className="icon-btn icon-btn--light"
          onClick={onClose}
          aria-label="Close gallery lightbox"
        >
          <X size={22} aria-hidden="true" />
        </button>
      </div>

      <div className="lightbox__stage">
        <button
          type="button"
          className="lightbox__nav lightbox__nav--prev"
          onClick={() => onChangeIndex((activeIndex - 1 + frames.length) % frames.length)}
          aria-label="Previous gallery image"
        >
          <ChevronLeft size={26} aria-hidden="true" />
        </button>

        <figure className="lightbox__figure">
          <div className="lightbox__artwork">
            <SceneArtwork variant={property.sceneVariant} scene={scene} />
          </div>
          <figcaption>{scene.caption}</figcaption>
          <div className="lightbox__mobile-nav">
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              onClick={() => onChangeIndex((activeIndex - 1 + frames.length) % frames.length)}
              aria-label="Previous image"
            >
              <ChevronLeft size={16} aria-hidden="true" /> Prev
            </button>
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              onClick={() => onChangeIndex((activeIndex + 1) % frames.length)}
              aria-label="Next image"
            >
              Next <ChevronRight size={16} aria-hidden="true" />
            </button>
          </div>
        </figure>

        <button
          type="button"
          className="lightbox__nav lightbox__nav--next"
          onClick={() => onChangeIndex((activeIndex + 1) % frames.length)}
          aria-label="Next gallery image"
        >
          <ChevronRight size={26} aria-hidden="true" />
        </button>
      </div>

      <div className="lightbox__thumbs" role="tablist" aria-label="Gallery thumbnails">
        {frames.map((frame, i) => (
          <button
            key={frame.id}
            type="button"
            role="tab"
            aria-selected={i === activeIndex}
            className={`lightbox__thumb ${i === activeIndex ? 'is-active' : ''}`}
            onClick={() => onChangeIndex(i)}
            aria-label={`View image ${i + 1}: ${frame.caption}`}
          >
            <SceneArtwork variant={property.sceneVariant} scene={frame} />
          </button>
        ))}
      </div>
    </div>
  );
};
