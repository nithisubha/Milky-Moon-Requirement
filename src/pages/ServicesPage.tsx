import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { ServicesSection } from '../components/ServicesSection';
import { HowItWorksSection } from '../components/HowItWorksSection';
import { getWhatsAppUrl } from '../data/siteData';

export const ServicesPage: React.FC = () => {
  return (
    <div>
      {/* Page Header */}
      <section className="bg-gradient-to-br from-[#152747] to-[#1746A2] py-16 text-white sm:py-20">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <span className="inline-block rounded-full bg-white/10 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#EAF2FF]">
              Our Services
            </span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-5xl">
              Overseas Recruitment &amp; Career Support Services
            </h1>
            <p className="mt-4 max-w-2xl text-base text-[#EAF2FF]/90 sm:text-lg">
              Explore our candidate-focused services designed to guide you
              through international job opportunities and applications.
            </p>
            <div className="mt-7">
              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-bold text-[#1746A2] shadow-lg transition-all hover:bg-[#EAF2FF]"
              >
                Enquire on WhatsApp
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-white/20 shadow-2xl">
              <img
                src="/images/services-office.jpg"
                alt="International professionals collaborating in a global business office"
                className="h-[280px] w-full object-cover sm:h-[320px]"
              />
            </div>
          </div>
        </div>
      </section>

      <ServicesSection />
      <HowItWorksSection />
    </div>
  );
};
