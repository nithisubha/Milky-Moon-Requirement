import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, MapPin, MessageCircle, Clock } from 'lucide-react';
import { Logo } from './Logo';
import {
  BUSINESS_INFO,
  BUSINESS_HOURS,
  SOCIAL_LINKS,
  getWhatsAppUrl,
} from '../data/siteData';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#152747] text-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <Logo lightText />
            <p className="text-sm leading-relaxed text-[#EAF2FF]/80">
              Connecting talented individuals with international employment
              opportunities and providing dedicated guidance throughout the
              recruitment journey.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-[#EAF2FF]">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              {BUSINESS_INFO.achievement}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#EAF2FF]">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#EAF2FF]/80">
              <li>
                <Link to="/" className="hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-white transition-colors">
                  Our Services
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">
                  Contact Us
                </Link>
              </li>
            </ul>
            {/* Editable Social Links */}
            <div className="mt-6 flex flex-wrap gap-3">
              {SOCIAL_LINKS.filter((s) => s.enabled).map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-[#EAF2FF] transition-colors hover:bg-[#1746A2]"
                >
                  {social.name}
                </a>
              ))}
            </div>
          </div>

          {/* Contact Details */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#EAF2FF]">
              Contact Info
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-[#EAF2FF]/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#EAF2FF]" />
                <span>{BUSINESS_INFO.fullAddress}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#EAF2FF]" />
                <a
                  href={BUSINESS_INFO.phoneHref}
                  className="hover:text-white transition-colors"
                >
                  {BUSINESS_INFO.phoneDisplay}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <MessageCircle className="h-4 w-4 shrink-0 text-emerald-400" />
                <a
                  href={getWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  WhatsApp: {BUSINESS_INFO.whatsappDisplay}
                </a>
              </li>
            </ul>
          </div>

          {/* Business Hours */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#EAF2FF]">
              Business Hours
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#EAF2FF]/80">
              {BUSINESS_HOURS.map((item) => (
                <li key={item.day} className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#EAF2FF]/70" />
                  <div>
                    <div className="font-medium text-white">{item.day}</div>
                    <div className="text-xs text-[#EAF2FF]/75">{item.hours}</div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-white/15 pt-8 flex flex-col items-center justify-between gap-4 text-xs text-[#EAF2FF]/70 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {BUSINESS_INFO.name}. All rights
            reserved.
          </p>
          <p>Sankarakovil, Tamil Nadu, India</p>
        </div>
      </div>
    </footer>
  );
};
