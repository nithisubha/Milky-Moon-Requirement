import React, { useState } from 'react';
import { ILLUSTRATIVE_COUNTRIES } from '../data/siteData';

export const CountriesSection: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>(
    ILLUSTRATIVE_COUNTRIES[0]?.id ?? ''
  );

  return (
    <section className="bg-[#EAF2FF]/45 py-20 sm:py-24" id="countries">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-block rounded-full bg-white px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#1746A2] shadow-xs">
            Global Destinations
          </span>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#152747] sm:text-4xl">
            Explore Career Opportunities Around the World
          </h2>
          <p className="mt-4 text-sm text-[#152747]/75 sm:text-base">
            Illustrative international destinations where candidates explore
            overseas career paths. Availability depends on current employer
            requirements.
          </p>
        </div>

        {/* Country Cards */}
        <div className="mt-12 rounded-3xl border border-[#EAF2FF] bg-white p-4 shadow-lg shadow-[#1746A2]/5 sm:p-8">
          {/* Country Cards Grid */}
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-5">
            {ILLUSTRATIVE_COUNTRIES.map((country) => {
              const isSelected = country.id === selectedId;
              return (
                <button
                  key={country.id}
                  type="button"
                  onClick={() => setSelectedId(country.id)}
                  className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition-all duration-200 ${
                    isSelected
                      ? 'border-[#1746A2] bg-[#EAF2FF]/70 shadow-sm'
                      : 'border-[#EAF2FF] bg-white hover:border-[#1746A2]/40 hover:bg-[#EAF2FF]/30'
                  }`}
                >
                  <span className="inline-flex items-center rounded-md bg-[#1746A2]/10 px-2 py-0.5 text-[11px] font-bold text-[#1746A2]">
                    {country.code}
                  </span>
                  <span className="mt-2 text-sm font-bold text-[#152747]">
                    {country.name}
                  </span>
                  <span className="mt-0.5 text-xs text-[#152747]/65">
                    {country.region}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
