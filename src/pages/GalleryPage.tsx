import React, { useEffect, useState } from 'react';
import { Image as ImageIcon, Loader2, X, ZoomIn } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { trackButtonClick } from '../lib/analytics';
import { GalleryImage, GALLERY_CATEGORIES } from '../types/gallery';

export const GalleryPage: React.FC = () => {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lightboxImage, setLightboxImage] = useState<GalleryImage | null>(null);

  useEffect(() => {
    const fetchPublishedImages = async () => {
      setError(null);

      const { data, error: fetchError } = await supabase
        .from('gallery_images')
        .select('*')
        .eq('is_published', true)
        .order('display_order', { ascending: true })
        .order('created_at', { ascending: false });

      if (fetchError) {
        setError('Unable to load gallery images right now. Please try again later.');
      } else {
        setImages((data as GalleryImage[]) ?? []);
      }
      setIsLoading(false);
    };

    fetchPublishedImages();

    const handleFocus = () => {
      fetchPublishedImages();
    };
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, []);

  const categories = ['All', ...GALLERY_CATEGORIES];
  const filteredImages =
    selectedCategory === 'All'
      ? images
      : images.filter((img) => img.category === selectedCategory);

  return (
    <div>
      {/* Page Header */}
      <section className="bg-gradient-to-br from-[#152747] to-[#1746A2] py-16 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-block rounded-full bg-white/10 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#EAF2FF]">
            Our Gallery
          </span>
          <h1 className="mt-4 max-w-3xl text-3xl font-extrabold tracking-tight sm:text-5xl">
            Moments, Placements &amp; Global Journeys
          </h1>
          <p className="mt-4 max-w-2xl text-base text-[#EAF2FF]/90 sm:text-lg">
            Explore highlights from Milky Moon Recruitment Consultancy — candidate
            placements, interviews, and our team.
          </p>
        </div>
      </section>

      {/* Gallery Content */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Category Filter */}
          <div className="mb-10 flex flex-wrap items-center justify-center gap-2.5">
            {categories.map((cat) => {
              const isActive = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat);
                    trackButtonClick(`Gallery Filter: ${cat}`, '/gallery');
                  }}
                  className={`rounded-full px-4 py-2 text-xs font-bold transition-all sm:text-sm ${
                    isActive
                      ? 'bg-[#1746A2] text-white shadow-md shadow-[#1746A2]/25'
                      : 'border border-[#EAF2FF] bg-[#EAF2FF]/35 text-[#152747] hover:bg-[#EAF2FF]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-24 text-[#1746A2]">
              <Loader2 className="h-8 w-8 animate-spin" />
              <p className="mt-3 text-sm font-medium text-[#152747]/70">
                Loading gallery...
              </p>
            </div>
          ) : error ? (
            <div className="mt-10 rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-800">
              {error}
            </div>
          ) : filteredImages.length === 0 ? (
            <div className="mt-12 rounded-3xl border border-dashed border-[#EAF2FF] bg-[#EAF2FF]/20 py-20 text-center">
              <ImageIcon className="mx-auto h-12 w-12 text-[#1746A2]/40" />
              <h2 className="mt-4 text-lg font-bold text-[#152747]">
                No images to display yet
              </h2>
              <p className="mt-1 text-sm text-[#152747]/65">
                {selectedCategory === 'All'
                  ? 'New gallery photos will appear here soon.'
                  : `No published images in "${selectedCategory}" yet.`}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredImages.map((img) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => {
                    setLightboxImage(img);
                    trackButtonClick('Gallery Image View', '/gallery');
                  }}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-[#EAF2FF] bg-white text-left shadow-xs transition-all duration-200 hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#EAF2FF]/30">
                    <img
                      src={img.image_url}
                      alt={img.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-[#152747]/0 transition-colors group-hover:bg-[#152747]/25">
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#1746A2] opacity-0 shadow-md transition-opacity group-hover:opacity-100">
                        <ZoomIn className="h-5 w-5" />
                      </span>
                    </div>
                  </div>

                  <div className="p-5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#1746A2]">
                      {img.category}
                    </span>
                    <h3 className="mt-1 text-base font-bold text-[#152747]">
                      {img.title}
                    </h3>
                    {img.description && (
                      <p className="mt-1.5 line-clamp-2 text-sm text-[#152747]/70">
                        {img.description}
                      </p>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Lightbox Modal */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#152747]/85 p-4 backdrop-blur-xs"
          onClick={() => setLightboxImage(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-4xl overflow-hidden rounded-3xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxImage(null)}
              aria-label="Close preview"
              className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#152747] shadow-md transition-colors hover:bg-white"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="max-h-[70vh] w-full bg-[#152747]">
              <img
                src={lightboxImage.image_url}
                alt={lightboxImage.title}
                className="mx-auto max-h-[70vh] w-auto object-contain"
              />
            </div>

            <div className="p-6">
              <span className="text-xs font-bold uppercase tracking-wider text-[#1746A2]">
                {lightboxImage.category}
              </span>
              <h3 className="mt-1 text-xl font-extrabold text-[#152747]">
                {lightboxImage.title}
              </h3>
              {lightboxImage.description && (
                <p className="mt-2 text-sm leading-relaxed text-[#152747]/75">
                  {lightboxImage.description}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
