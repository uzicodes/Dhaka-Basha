"use client";

import { useReducer, useCallback, useEffect } from "react";
import Image from "next/image";

interface ImageGalleryProps {
  images: string[];
}

interface GalleryState {
  activeIndex: number;
  fullscreenIndex: number | null;
}

type GalleryAction =
  | { type: "SET_ACTIVE"; index: number }
  | { type: "NEXT_ACTIVE"; length: number }
  | { type: "PREV_ACTIVE"; length: number }
  | { type: "OPEN_FULLSCREEN"; index: number }
  | { type: "CLOSE_FULLSCREEN" }
  | { type: "NEXT_FULLSCREEN"; length: number }
  | { type: "PREV_FULLSCREEN"; length: number };

const initialGalleryState: GalleryState = {
  activeIndex: 0,
  fullscreenIndex: null,
};

function galleryReducer(state: GalleryState, action: GalleryAction): GalleryState {
  switch (action.type) {
    case "SET_ACTIVE":
      return { ...state, activeIndex: action.index };
    case "NEXT_ACTIVE":
      return { ...state, activeIndex: (state.activeIndex + 1) % action.length };
    case "PREV_ACTIVE":
      return { ...state, activeIndex: (state.activeIndex - 1 + action.length) % action.length };
    case "OPEN_FULLSCREEN":
      return { ...state, fullscreenIndex: action.index };
    case "CLOSE_FULLSCREEN":
      return { ...state, fullscreenIndex: null };
    case "NEXT_FULLSCREEN":
      return state.fullscreenIndex !== null
        ? { ...state, fullscreenIndex: (state.fullscreenIndex + 1) % action.length }
        : state;
    case "PREV_FULLSCREEN":
      return state.fullscreenIndex !== null
        ? { ...state, fullscreenIndex: (state.fullscreenIndex - 1 + action.length) % action.length }
        : state;
  }
}

export default function ImageGallery({ images }: ImageGalleryProps) {
  const [{ activeIndex, fullscreenIndex }, dispatch] = useReducer(
    galleryReducer,
    initialGalleryState
  );

  // Close or navigate fullscreen via keyboard
  useEffect(() => {
    if (fullscreenIndex === null) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        dispatch({ type: "CLOSE_FULLSCREEN" });
      } else if (e.key === "ArrowRight") {
        dispatch({ type: "NEXT_FULLSCREEN", length: images.length });
      } else if (e.key === "ArrowLeft") {
        dispatch({ type: "PREV_FULLSCREEN", length: images.length });
      }
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [fullscreenIndex, images.length]);

  // Lock body scroll when fullscreen is open
  useEffect(() => {
    if (fullscreenIndex !== null) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [fullscreenIndex]);

  const goNext = useCallback(() => {
    dispatch({ type: "NEXT_ACTIVE", length: images.length });
  }, [images.length]);

  const goPrev = useCallback(() => {
    dispatch({ type: "PREV_ACTIVE", length: images.length });
  }, [images.length]);

  const goFullscreenNext = useCallback(() => {
    dispatch({ type: "NEXT_FULLSCREEN", length: images.length });
  }, [images.length]);

  const goFullscreenPrev = useCallback(() => {
    dispatch({ type: "PREV_FULLSCREEN", length: images.length });
  }, [images.length]);

  if (!images || images.length === 0) {
    return (
      <div className="w-full aspect-video bg-slate-50 border-2 border-dashed border-slate-200 rounded-[15px] flex flex-col items-center justify-center mb-6 text-slate-400">
        <svg className="w-12 h-12 mb-3 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        <span className="font-medium text-sm md:text-base">কোনো ছবি আপলোড করা হয়নি</span>
      </div>
    );
  }

  return (
    <>
      {/* Main Image Viewer */}
      <div className="mb-6">
        {/* Hero image */}
        <div className="relative w-full aspect-video rounded-[15px] overflow-hidden bg-slate-100 group">
          <Image
            src={images[activeIndex]}
            alt={`ছবি ${activeIndex + 1}`}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover cursor-pointer transition-transform duration-300 group-hover:scale-[1.02]"
            onClick={() => dispatch({ type: "OPEN_FULLSCREEN", index: activeIndex })}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                dispatch({ type: "OPEN_FULLSCREEN", index: activeIndex });
              }
            }}
            tabIndex={0}
            role="button"
          />

          {/* Fullscreen hint */}
          <button
            type="button"
            onClick={() => dispatch({ type: "OPEN_FULLSCREEN", index: activeIndex })}
            className="absolute top-3 right-3 bg-black/50 hover:bg-black/70 text-white p-2 rounded-lg transition-all opacity-0 group-hover:opacity-100 backdrop-blur-sm"
            title="ফুলস্ক্রিনে দেখুন"
            aria-label="Open fullscreen"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
            </svg>
          </button>

          {/* Image counter badge */}
          <span className="absolute bottom-3 right-3 bg-black/50 text-white text-xs font-semibold px-3 py-1.5 rounded-full backdrop-blur-sm">
            {activeIndex + 1} / {images.length}
          </span>

          {/* Navigation arrows (only if more than 1 image) */}
          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={goPrev}
                className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/70 text-white w-10 h-10 rounded-full flex items-center justify-center transition-all opacity-0 group-hover:opacity-100 backdrop-blur-sm"
                aria-label="Previous image"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <button
                type="button"
                onClick={goNext}
                className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/70 text-white w-10 h-10 rounded-full flex items-center justify-center transition-all opacity-0 group-hover:opacity-100 backdrop-blur-sm"
                aria-label="Next image"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </>
          )}
        </div>

        {/* Thumbnail strip (only if more than 1 image) */}
        {images.length > 1 && (
          <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
            {images.map((src, idx) => (
              <button
                type="button"
                key={src}
                onClick={() => dispatch({ type: "SET_ACTIVE", index: idx })}
                className={`relative flex-shrink-0 w-20 h-16 rounded-lg overflow-hidden border-2 transition-all duration-200 ${
                  idx === activeIndex
                    ? "border-[#2d79f3] shadow-md ring-2 ring-[#2d79f3]/30"
                    : "border-transparent opacity-60 hover:opacity-100 hover:border-slate-300"
                }`}
              >
                <Image
                  src={src}
                  alt={`থাম্বনেইল ${idx + 1}`}
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Fullscreen Lightbox */}
      {fullscreenIndex !== null && (
        <div
          className="fixed inset-0 z-[9999] bg-black/95 flex items-center justify-center"
          onClick={() => dispatch({ type: "CLOSE_FULLSCREEN" })}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              dispatch({ type: "CLOSE_FULLSCREEN" });
            }
          }}
          tabIndex={0}
          role="button"
        >
          {/* Close button */}
          <button
            type="button"
            onClick={() => dispatch({ type: "CLOSE_FULLSCREEN" })}
            className="absolute top-4 right-4 z-10 bg-white/10 hover:bg-white/20 text-white w-11 h-11 rounded-full flex items-center justify-center transition-all backdrop-blur-sm"
            aria-label="Close fullscreen"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          {/* Counter */}
          <span className="absolute top-5 left-1/2 -translate-x-1/2 text-white/70 text-sm font-medium backdrop-blur-sm bg-white/10 px-4 py-1.5 rounded-full">
            {fullscreenIndex + 1} / {images.length}
          </span>

          {/* Image */}
          <div
            className="relative w-[90vw] h-[85vh] flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={images[fullscreenIndex]}
              alt={`ছবি ${fullscreenIndex + 1}`}
              fill
              sizes="90vw"
              className="object-contain shadow-2xl select-none rounded-lg"
              draggable={false}
            />
          </div>

          {/* Navigation arrows */}
          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goFullscreenPrev();
                }}
                className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/25 text-white w-12 h-12 rounded-full flex items-center justify-center transition-all backdrop-blur-sm"
                aria-label="Previous fullscreen image"
              >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goFullscreenNext();
                }}
                className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/25 text-white w-12 h-12 rounded-full flex items-center justify-center transition-all backdrop-blur-sm"
                aria-label="Next fullscreen image"
              >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </>
          )}
        </div>
      )}
    </>
  );
}
