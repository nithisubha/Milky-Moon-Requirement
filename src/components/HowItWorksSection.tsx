import React from 'react';
import { HOW_IT_WORKS_STEPS } from '../data/siteData';

export const HowItWorksSection: React.FC = () => {
  return (
    <section className="bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-block rounded-full bg-[#EAF2FF] px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#1746A2]">
            Simple Process
          </span>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#152747] sm:text-4xl">
            How It Works
          </h2>
          <p className="mt-4 text-base text-[#152747]/75">
            A clear, four-step recruitment support process designed around your
            career goals.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {HOW_IT_WORKS_STEPS.map((item, idx) => (
            <div
              key={item.step}
              className="relative rounded-2xl border border-[#EAF2FF] bg-white p-7 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#1746A2] text-sm font-extrabold text-white shadow-md shadow-[#1746A2]/25">
                  {item.step}
                </span>
                {idx < HOW_IT_WORKS_STEPS.length - 1 && (
                  <span className="hidden text-xs font-semibold text-[#1746A2]/40 lg:inline">
                    Step {idx + 1} →
                  </span>
                )}
              </div>
              <h3 className="mt-6 text-lg font-bold text-[#152747]">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#152747]/75">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
