import React from 'react';
import { ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { BUSINESS_INFO, getWhatsAppUrl } from '../data/siteData';
import { AnimatedCounter } from '../components/AnimatedCounter';

export const AboutPage: React.FC = () => {
  return (
    <div>
      {/* Page Header */}
      <section className="bg-gradient-to-br from-[#152747] to-[#1746A2] py-16 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-block rounded-full bg-white/10 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#EAF2FF]">
            About Us
          </span>
          <h1 className="mt-4 max-w-3xl text-3xl font-extrabold tracking-tight sm:text-5xl">
            Your Trusted Partner for Overseas Career Opportunities
          </h1>
        </div>
      </section>

      {/* Main About Content */}
      <section className="bg-white py-16 sm:py-24">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div className="space-y-6">
            <h2 className="text-2xl font-extrabold text-[#152747] sm:text-3xl">
              Connecting Talent with International Opportunities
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

            <div className="rounded-2xl border border-[#EAF2FF] bg-[#EAF2FF]/50 p-6">
              <div className="text-3xl font-extrabold text-[#1746A2]">
                <AnimatedCounter target={50} suffix="+" /> Candidates Sent Abroad
              </div>
              <p className="mt-2 text-sm text-[#152747]/75">
                A verified milestone reflecting our commitment to guiding
                candidates toward international career opportunities.
              </p>
            </div>

            <ul className="space-y-3 pt-2">
              {[
                'Candidate-focused recruitment guidance',
                'Transparent communication at every step',
                'Dedicated support for overseas applications',
              ].map((point) => (
                <li
                  key={point}
                  className="flex items-center gap-3 text-sm font-medium text-[#152747]"
                >
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-[#1746A2]" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <div className="pt-2">
              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#1746A2] px-7 py-3.5 text-sm font-bold text-white shadow-md transition-all hover:bg-[#123884]"
              >
                Speak With Our Team on WhatsApp
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div className="space-y-6">
            <div className="overflow-hidden rounded-3xl border border-[#EAF2FF] shadow-xl">
              <img
                src="/images/about-consultation.jpg"
                alt="Milky Moon Recruitment Consultancy team consultation"
                className="h-[380px] w-full object-cover"
              />
            </div>
            <div className="rounded-2xl border border-[#EAF2FF] bg-white p-6 shadow-sm">
              <h3 className="text-lg font-bold text-[#152747]">
                {BUSINESS_INFO.name}
              </h3>
              <p className="mt-1 text-sm text-[#152747]/75">
                {BUSINESS_INFO.fullAddress}
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
