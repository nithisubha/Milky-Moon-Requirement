import React, { useState } from 'react';
import {
  Phone,
  MessageCircle,
  MapPin,
  Clock,
  Send,
  CheckCircle2,
} from 'lucide-react';
import {
  BUSINESS_INFO,
  BUSINESS_HOURS,
  ILLUSTRATIVE_COUNTRIES,
  getWhatsAppUrl,
} from '../data/siteData';
import { trackButtonClick } from '../lib/analytics';

export const ContactPage: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    preferredCountry: ILLUSTRATIVE_COUNTRIES[0]?.name ?? 'United Arab Emirates',
    message: '',
  });
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const lines = [
      'Hello Milky Moon Recruitment Consultancy,',
      `Name: ${formData.name}`,
      `Phone / WhatsApp: ${formData.phone}`,
      formData.email ? `Email: ${formData.email}` : null,
      `Preferred Country: ${formData.preferredCountry}`,
      `Message: ${formData.message}`,
    ].filter(Boolean);

    const whatsappUrl = getWhatsAppUrl(lines.join('\n'));
    trackButtonClick('Contact / Enquiry', '/contact');
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');

    setStatus('success');
    setFormData({
      name: '',
      phone: '',
      email: '',
      preferredCountry: ILLUSTRATIVE_COUNTRIES[0]?.name ?? 'United Arab Emirates',
      message: '',
    });
  };

  return (
    <div>
      {/* Page Header */}
      <section className="bg-gradient-to-br from-[#152747] to-[#1746A2] py-16 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-block rounded-full bg-white/10 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#EAF2FF]">
            Contact Us
          </span>
          <h1 className="mt-4 max-w-3xl text-3xl font-extrabold tracking-tight sm:text-5xl">
            Let&apos;s Build Your Global Career Together!
          </h1>
          <p className="mt-4 max-w-2xl text-base text-[#EAF2FF]/90 sm:text-lg">
            Reach out to Milky Moon Recruitment Consultancy via WhatsApp, phone,
            or our enquiry form.
          </p>
        </div>
      </section>

      <section className="bg-white py-16 sm:py-24">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* Left Column: Contact Info & Map */}
          <div className="space-y-8 lg:col-span-5">
            <div className="rounded-3xl border border-[#EAF2FF] bg-[#EAF2FF]/40 p-7 space-y-6">
              <div>
                <h2 className="text-xl font-extrabold text-[#152747]">
                  {BUSINESS_INFO.name}
                </h2>
                <p className="mt-1 text-sm text-[#152747]/75">
                  Overseas Recruitment &amp; Career Guidance
                </p>
              </div>

              <div className="space-y-4 text-sm text-[#152747]">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#1746A2]" />
                  <div>
                    <div className="font-bold">Office Address</div>
                    <div className="mt-1 text-[#152747]/80">
                      {BUSINESS_INFO.addressLines.map((line) => (
                        <div key={line}>{line}</div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Phone className="h-5 w-5 shrink-0 text-[#1746A2]" />
                  <div>
                    <div className="font-bold">Phone</div>
                    <a
                      href={BUSINESS_INFO.phoneHref}
                      className="text-[#1746A2] font-semibold hover:underline"
                    >
                      {BUSINESS_INFO.phoneDisplay}
                    </a>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <MessageCircle className="h-5 w-5 shrink-0 text-[#25D366]" />
                  <div>
                    <div className="font-bold">WhatsApp</div>
                    <a
                      href={getWhatsAppUrl()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#1746A2] font-semibold hover:underline"
                    >
                      {BUSINESS_INFO.whatsappDisplay}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#1746A2]" />
                  <div>
                    <div className="font-bold">Business Hours</div>
                    <div className="mt-1 space-y-1 text-[#152747]/80">
                      {BUSINESS_HOURS.map((item) => (
                        <div key={item.day}>
                          <span className="font-medium">{item.day}:</span>{' '}
                          {item.hours}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                <a
                  href={BUSINESS_INFO.phoneHref}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border-2 border-[#1746A2] px-5 py-3 text-sm font-bold text-[#1746A2] transition-colors hover:bg-[#1746A2] hover:text-white"
                >
                  <Phone className="h-4 w-4" />
                  Call Now
                </a>
                <a
                  href={getWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-3 text-sm font-bold text-white shadow-md transition-colors hover:bg-[#1ebe5d]"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp Enquiry
                </a>
              </div>
            </div>

            {/* Google Maps Embed */}
            <div className="overflow-hidden rounded-3xl border border-[#EAF2FF] shadow-sm">
              <iframe
                title="Milky Moon Recruitment Consultancy Location"
                src="https://www.google.com/maps?q=Sankarakovil,Tamil+Nadu,627755&output=embed"
                className="h-64 w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>

          {/* Right Column: Contact Form */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-[#EAF2FF] bg-white p-7 shadow-lg shadow-[#1746A2]/5 sm:p-10">
              <h2 className="text-2xl font-extrabold text-[#152747]">
                Send Us an Enquiry
              </h2>
              <p className="mt-2 text-sm text-[#152747]/75">
                Fill out the form below and our team will get back to you.
              </p>

              {status === 'success' && (
                <div className="mt-6 flex items-center gap-3 rounded-2xl bg-emerald-50 p-4 text-sm font-medium text-emerald-800 border border-emerald-200">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                  <span>
                    Thank you for your enquiry! Our team will contact you
                    shortly.
                  </span>
                </div>
              )}

              {status === 'error' && (
                <div className="mt-6 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900 border border-amber-200">
                  We could not submit the form right now. Please{' '}
                  <a
                    href={getWhatsAppUrl(
                      `Hello Milky Moon Recruitment Consultancy, my name is ${formData.name || 'a candidate'}. I am interested in opportunities in ${formData.preferredCountry}. ${formData.message}`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold underline text-[#1746A2]"
                  >
                    click here to send your enquiry directly via WhatsApp
                  </a>
                  .
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-7 space-y-5">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="name"
                      className="block text-sm font-semibold text-[#152747]"
                    >
                      Full Name *
                    </label>
                    <input
                      id="name"
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      placeholder="Your full name"
                      className="mt-1.5 w-full rounded-xl border border-[#EAF2FF] bg-[#EAF2FF]/25 px-4 py-3 text-sm text-[#152747] focus:border-[#1746A2] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1746A2]/20"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="phone"
                      className="block text-sm font-semibold text-[#152747]"
                    >
                      Phone / WhatsApp Number *
                    </label>
                    <input
                      id="phone"
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData({ ...formData, phone: e.target.value })
                      }
                      placeholder="+91 98765 43210"
                      className="mt-1.5 w-full rounded-xl border border-[#EAF2FF] bg-[#EAF2FF]/25 px-4 py-3 text-sm text-[#152747] focus:border-[#1746A2] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1746A2]/20"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="email"
                      className="block text-sm font-semibold text-[#152747]"
                    >
                      Email Address
                    </label>
                    <input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      placeholder="you@example.com"
                      className="mt-1.5 w-full rounded-xl border border-[#EAF2FF] bg-[#EAF2FF]/25 px-4 py-3 text-sm text-[#152747] focus:border-[#1746A2] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1746A2]/20"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="country"
                      className="block text-sm font-semibold text-[#152747]"
                    >
                      Preferred Country
                    </label>
                    <select
                      id="country"
                      value={formData.preferredCountry}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          preferredCountry: e.target.value,
                        })
                      }
                      className="mt-1.5 w-full rounded-xl border border-[#EAF2FF] bg-[#EAF2FF]/25 px-4 py-3 text-sm text-[#152747] focus:border-[#1746A2] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1746A2]/20"
                    >
                      {ILLUSTRATIVE_COUNTRIES.map((c) => (
                        <option key={c.id} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="message"
                    className="block text-sm font-semibold text-[#152747]"
                  >
                    Message *
                  </label>
                  <textarea
                    id="message"
                    rows={4}
                    required
                    value={formData.message}
                    onChange={(e) =>
                      setFormData({ ...formData, message: e.target.value })
                    }
                    placeholder="Share your skills, experience, or the overseas opportunities you are interested in..."
                    className="mt-1.5 w-full rounded-xl border border-[#EAF2FF] bg-[#EAF2FF]/25 px-4 py-3 text-sm text-[#152747] focus:border-[#1746A2] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1746A2]/20"
                  />
                </div>

                <button
                  type="submit"
                  disabled={status === 'submitting'}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1746A2] px-7 py-3.5 text-sm font-bold text-white shadow-md transition-all hover:bg-[#123884] disabled:opacity-60 sm:w-auto"
                >
                  <Send className="h-4 w-4" />
                  {status === 'submitting' ? 'Sending...' : 'Submit Enquiry'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
