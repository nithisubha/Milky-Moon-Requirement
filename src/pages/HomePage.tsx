import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Globe2,
  Users,
  Compass,
  Award,
  CheckCircle2,
} from 'lucide-react';
import { BUSINESS_INFO } from '../data/siteData';
import { supabase } from '../lib/supabase';
import { GalleryImage } from '../types/gallery';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { ServicesSection } from '../components/ServicesSection';
import { CountriesSection } from '../components/CountriesSection';
import { HowItWorksSection } from '../components/HowItWorksSection';

const WHY_CHOOSE_ITEMS = [
  {
    icon: <Award className="h-6 w-6" />,
    stat: true,
    title: '50+ Candidates Sent Abroad',
    description: 'Verified track record of assisting candidates with overseas placements.',
  },
  {
    icon: <Globe2 className="h-6 w-6" />,
    stat: false,
    title: 'International Job Opportunities',
    description: 'Access to diverse career pathways across global destinations.',
  },
  {
    icon: <Users className="h-6 w-6" />,
    stat: false,
    title: 'Candidate-Focused Support',
    description: 'Personalized attention tailored to your skills and career goals.',
  },
  {
    icon: <Compass className="h-6 w-6" />,
    stat: false,
    title: 'Professional Career Guidance',
    description: 'Clear, structured advice for planning your international career.',
  },
  {
    icon: <CheckCircle2 className="h-6 w-6" />,
    stat: false,
    title: 'Dedicated Recruitment Assistance',
    description: 'Step-by-step support throughout your recruitment journey.',
  },
];

export const HomePage: React.FC = () => {
  const [featuredImages, setFeaturedImages] = useState<GalleryImage[]>([]);

  useEffect(() => {
    const fetchActiveHomepageImages = async () => {
      const { data, error } = await supabase.rpc('get_active_homepage_gallery');
      if (!error && Array.isArray(data)) {
        const active = (data as GalleryImage[]).filter(
          (img) =>
            img.category !== 'Completed Interviews' &&
            img.interview_status !== 'Completed'
        );
        setFeaturedImages(active);
      }
    };
    fetchActiveHomepageImages();
  }, []);

  return (
    <div>
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#152747] via-[#1746A2] to-[#1d54bd] text-white">
        {/* Subtle animated globe background */}
        <div
          className="pointer-events-none absolute -right-32 -top-32 h-[540px] w-[540px] rounded-full border border-white/10 opacity-30 animate-spin-slow"
          aria-hidden="true"
        >
          <div className="absolute inset-8 rounded-full border border-dashed border-white/20" />
          <div className="absolute inset-20 rounded-full border border-white/15" />
        </div>

        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7 space-y-7">
            <div className="inline-flex items-center gap-2.5 rounded-full bg-white/10 px-4 py-2 text-xs font-semibold tracking-wide text-[#EAF2FF] backdrop-blur-sm border border-white/15">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              {BUSINESS_INFO.achievement}
            </div>

            <h1 className="text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Your Global Career Journey Starts Here!
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-[#EAF2FF]/90 sm:text-lg">
              Discover International Job Opportunities with Milky Moon
              Recruitment Consultancy. We Help You Take the Next Step Towards
              Your Dream Career Abroad.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <a
                href="#countries"
                className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-bold text-[#1746A2] shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#EAF2FF]"
              >
                Explore Abroad Jobs
                <Globe2 className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div className="relative lg:col-span-5">
            <div className="relative overflow-hidden rounded-3xl border border-white/20 shadow-2xl">
              <img
                src="/images/hero-global.jpg"
                alt="International professionals walking through a modern airport terminal"
                className="h-[380px] w-full object-cover sm:h-[440px]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#152747]/70 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 rounded-2xl bg-white/95 p-4 text-[#152747] backdrop-blur-md shadow-lg animate-float-slow">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#1746A2]">
                      Verified Milestone
                    </p>
                    <p className="text-2xl font-extrabold text-[#152747]">
                      <AnimatedCounter target={50} suffix="+" /> Candidates Sent
                      Abroad
                    </p>
                  </div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF2FF] text-[#1746A2]">
                    <Globe2 className="h-6 w-6" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT PREVIEW SECTION */}
      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl border border-[#EAF2FF] shadow-lg">
            <img
              src="/images/about-consultation.jpg"
              alt="Recruitment consultant advising a candidate in a modern office"
              className="h-[360px] w-full object-cover sm:h-[420px]"
              loading="lazy"
            />
          </div>
          <div className="space-y-6">
            <span className="inline-block rounded-full bg-[#EAF2FF] px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#1746A2]">
              About Us
            </span>
            <h2 className="text-3xl font-extrabold tracking-tight text-[#152747] sm:text-4xl">
              Your Trusted Partner for Overseas Career Opportunities
            </h2>
            <p className="text-base leading-relaxed text-[#152747]/80">
              Milky Moon Recruitment Consultancy is dedicated to connecting
              talented individuals with international employment opportunities. We
              support candidates in exploring overseas job opportunities and
              provide guidance throughout their recruitment journey.
            </p>
            <p className="text-base leading-relaxed text-[#152747]/80">
              Our mission is to help candidates move closer to their
              international career ambitions through professional recruitment
              assistance and candidate-focused support.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/about"
                className="inline-flex items-center gap-2 rounded-full bg-[#1746A2] px-6 py-3 text-sm font-semibold text-white shadow-md transition-all hover:bg-[#123884]"
              >
                Learn More About Us
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <span className="inline-flex items-center gap-2 rounded-full bg-[#EAF2FF] px-4 py-2.5 text-sm font-bold text-[#1746A2]">
                {BUSINESS_INFO.achievement}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* SCHEDULED HOMEPAGE GALLERY HIGHLIGHTS */}
      {featuredImages.length > 0 && (
        <section className="bg-[#EAF2FF]/40 py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="inline-block rounded-full bg-white px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#1746A2] shadow-xs">
                  Featured Highlights
                </span>
                <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-[#152747] sm:text-3xl">
                  Latest Updates &amp; Announcements
                </h2>
              </div>
              <Link
                to="/gallery"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1746A2] hover:underline"
              >
                View Full Gallery
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featuredImages.map((img) => (
                <div
                  key={img.id}
                  className="overflow-hidden rounded-2xl border border-[#EAF2FF] bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-[#EAF2FF]/30">
                    <img
                      src={img.image_url}
                      alt={img.title}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="p-5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#1746A2]">
                      {img.category}
                    </span>
                    <h3 className="mt-1 text-base font-bold text-[#152747]">
                      {img.title}
                    </h3>
                    {img.description && (
                      <p className="mt-1.5 line-clamp-2 text-sm text-[#152747]/75">
                        {img.description}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SERVICES SECTION */}
      <ServicesSection />

      {/* WHY CHOOSE MILKY MOON */}
      <section className="bg-[#152747] py-20 text-white sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-block rounded-full bg-white/10 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#EAF2FF]">
              Why Choose Us
            </span>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Why Choose Milky Moon?
            </h2>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {WHY_CHOOSE_ITEMS.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-white/10 bg-white/5 p-7 backdrop-blur-sm transition-all duration-300 hover:bg-white/10"
              >
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#1746A2] text-white">
                  {item.icon}
                </div>
                <h3 className="mt-5 text-xl font-bold text-white">
                  {item.stat ? (
                    <>
                      <AnimatedCounter target={50} suffix="+" /> Candidates Sent
                      Abroad
                    </>
                  ) : (
                    item.title
                  )}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#EAF2FF]/80">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* COUNTRIES SECTION */}
      <CountriesSection />

      {/* HOW IT WORKS */}
      <HowItWorksSection />
    </div>
  );
};
