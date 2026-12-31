import React from 'react';
import {
  Globe,
  Briefcase,
  Compass,
  MessageSquare,
  FileCheck,
  Headphones,
} from 'lucide-react';
import { SERVICES, ServiceItem } from '../data/siteData';

const ICON_MAP: Record<ServiceItem['iconName'], React.ReactNode> = {
  Globe: <Globe className="h-6 w-6" />,
  Briefcase: <Briefcase className="h-6 w-6" />,
  Compass: <Compass className="h-6 w-6" />,
  MessageSquare: <MessageSquare className="h-6 w-6" />,
  FileCheck: <FileCheck className="h-6 w-6" />,
  Headphones: <Headphones className="h-6 w-6" />,
};

export const ServicesSection: React.FC = () => {
  return (
    <section className="bg-white py-20 sm:py-24" id="services">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-block rounded-full bg-[#EAF2FF] px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#1746A2]">
            Our Services
          </span>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#152747] sm:text-4xl">
            Comprehensive Overseas Recruitment Support
          </h2>
          <p className="mt-4 text-base text-[#152747]/75 sm:text-lg">
            Dedicated guidance at every stage of your international career
            exploration.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((service) => (
            <div
              key={service.id}
              className="group flex flex-col justify-between rounded-2xl border border-[#EAF2FF] bg-white p-7 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-[#1746A2]/30 hover:shadow-xl hover:shadow-[#1746A2]/10"
            >
              <div>
                <div className="inline-flex h-13 w-13 items-center justify-center rounded-xl bg-[#EAF2FF] text-[#1746A2] transition-colors duration-300 group-hover:bg-[#1746A2] group-hover:text-white">
                  {ICON_MAP[service.iconName]}
                </div>
                <h3 className="mt-5 text-xl font-bold text-[#152747]">
                  {service.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#152747]/75">
                  {service.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
