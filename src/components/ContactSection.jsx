import React, { useState, useRef, useEffect } from 'react';
import {
  Mail,
  Phone,
  Copy,
  Check,
  ArrowUp,
  ArrowUpRight,
} from 'lucide-react';
import { translations } from '../data/translations';
import { LangTypeText } from './LangTypeText';
import { ScrollReveal } from './ScrollReveal';

const EMAIL_ADDRESS = 'win.py26p0048@gmail.com';
const PHONE_NUMBER = '0905675005';

function FacebookIcon({ className = 'h-4 w-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M22 12.06C22 6.504 17.523 2 12 2S2 6.504 2 12.06c0 5.022 3.657 9.184 8.438 9.94v-7.03h-2.54V12.06h2.54V9.845c0-2.522 1.492-3.915 3.777-3.915 1.094 0 2.238.197 2.238.197v2.476h-1.26c-1.243 0-1.63.775-1.63 1.57v1.887h2.773l-.443 2.91h-2.33V22c4.78-.756 8.437-4.918 8.437-9.94Z" />
    </svg>
  );
}

export function ContactSection({ t = translations.vi }) {
  const [copied, setCopied] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const copyTimerRef = useRef(null);
  const copyPhoneTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      if (copyPhoneTimerRef.current) clearTimeout(copyPhoneTimerRef.current);
    };
  }, []);

  const copyTextToClipboard = async (value) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(value);
      } else {
        const textArea = document.createElement('textarea');
        textArea.value = value;
        textArea.style.position = 'fixed';
        textArea.style.opacity = '0';
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
    } catch {
      const textArea = document.createElement('textarea');
      textArea.value = value;
      textArea.style.position = 'fixed';
      textArea.style.opacity = '0';
      document.body.appendChild(textArea);
      textArea.select();
      try {
        document.execCommand('copy');
      } catch {
        // Ignore if environment blocks clipboard access
      }
      document.body.removeChild(textArea);
    }
  };

  const handleCopyEmail = async () => {
    await copyTextToClipboard(EMAIL_ADDRESS);
    setCopied(true);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => {
      setCopied(false);
    }, 2000);
  };

  const handleCopyPhone = async () => {
    await copyTextToClipboard(PHONE_NUMBER);
    setCopiedPhone(true);
    if (copyPhoneTimerRef.current) clearTimeout(copyPhoneTimerRef.current);
    copyPhoneTimerRef.current = setTimeout(() => {
      setCopiedPhone(false);
    }, 1900);
  };

  return (
    <section
      id="contact"
      className="relative overflow-x-clip pt-24 pb-12 sm:pt-28 scroll-mt-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <ScrollReveal className="mb-12 flex flex-col items-start sm:mb-14">
          <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-4xl lg:text-[2.65rem]">
            <LangTypeText text={t.contact.heading} />
          </h2>

          <p className="mt-4 max-w-2xl font-sans text-sm leading-relaxed text-[#999999] sm:text-base">
            <LangTypeText text={t.contact.subtitle} />
          </p>
        </ScrollReveal>

        {/* Direct Contact Channels (3-Column Responsive Grid) */}
        <div>
          <ScrollReveal className="mb-5">
            <h3 className="text-lg sm:text-xl font-display font-semibold tracking-tight text-white hover:text-neutral-300 transition-colors duration-300">
              <LangTypeText text={t.contact.directHeading} />
            </h3>
          </ScrollReveal>

          <ScrollReveal
            stagger={0.1}
            className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-5"
          >
            {/* Email Card + Copy Button */}
            <div className="flex flex-col justify-between rounded-2xl border border-white/[0.14] bg-[#141414] p-5 transition-colors duration-200 hover:border-white/30">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.14] bg-[#0a0a0a] text-white">
                    <Mail className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-mono text-xs uppercase tracking-wider text-[#888888]">
                      <LangTypeText text={t.contact.emailLabel} />
                    </div>
                    <a
                      href={`mailto:${EMAIL_ADDRESS}`}
                      className="mt-1 block break-all font-mono text-sm font-medium text-white transition-colors hover:text-[#e5e5e5]"
                    >
                      {EMAIL_ADDRESS}
                    </a>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] pt-3.5">
                <a
                  href={`mailto:${EMAIL_ADDRESS}`}
                  className="inline-flex items-center gap-1 font-mono text-xs text-[#999999] transition-colors hover:text-white"
                >
                  <LangTypeText text={t.contact.sendEmail} />
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs font-medium transition-colors duration-200 ${
                    copied
                      ? 'border-white bg-white text-[#0a0a0a]'
                      : 'border-white/[0.14] bg-[#0a0a0a] text-[#e5e5e5] hover:border-white/35 hover:text-white'
                  }`}
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <LangTypeText text={t.contact.copiedBtn} />
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <LangTypeText text={t.contact.copyBtn} />
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Phone Card + Copy Button */}
            <div
              onClick={handleCopyPhone}
              className="group flex cursor-pointer flex-col justify-between gap-4 rounded-2xl border border-white/[0.14] bg-[#141414] p-5 transition-colors duration-200 hover:border-white/30"
            >
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.14] bg-[#0a0a0a] text-white transition-colors group-hover:border-white/35">
                  <Phone className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <div className="font-mono text-xs uppercase tracking-wider text-[#888888]">
                    <LangTypeText text={t.contact.phoneLabel} />
                  </div>
                  <div className="mt-1 font-mono text-sm font-semibold text-white sm:text-base">
                    {PHONE_NUMBER}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end border-t border-white/[0.08] pt-3.5">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleCopyPhone();
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs font-medium transition-colors duration-200 cursor-pointer ${
                    copiedPhone
                      ? 'border-white bg-white text-[#0a0a0a]'
                      : 'border-white/[0.14] bg-[#0a0a0a] text-[#e5e5e5] hover:border-white/35 hover:text-white'
                  }`}
                >
                  {copiedPhone ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <LangTypeText text={t.contact.copiedBtn} />
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <LangTypeText text={t.contact.copyBtn} />
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Clean Facebook Link Card */}
            <a
              href="https://www.facebook.com/anggzinn"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook Nguyễn Tô Win"
              className="group flex flex-col justify-between gap-4 rounded-2xl border border-white/[0.14] bg-[#141414] p-5 transition-colors duration-200 hover:border-white/30"
            >
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.14] bg-[#0a0a0a] text-white transition-colors group-hover:border-white/35">
                  <FacebookIcon className="h-4 w-4" />
                </div>
                <div>
                  <div className="font-mono text-xs uppercase tracking-wider text-[#888888]">
                    <LangTypeText text={t.contact.facebookLabel} />
                  </div>
                  <div className="mt-1 font-sans text-sm font-medium text-white sm:text-base">
                    Nguyễn Tô Win
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end border-t border-white/[0.08] pt-3.5">
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.14] bg-[#0a0a0a] px-3 py-1.5 font-mono text-xs font-medium text-[#e5e5e5] transition-colors duration-200 group-hover:border-white/35 group-hover:text-white">
                  <LangTypeText text={t.contact.visitBtn || 'Truy cập'} />
                  <ArrowUpRight
                    className="h-3.5 w-3.5 shrink-0"
                    aria-hidden="true"
                  />
                </span>
              </div>
            </a>
          </ScrollReveal>
        </div>

        {/* Clean Minimalist Footer */}
        <ScrollReveal
          as="footer"
          className="mt-20 border-t border-white/[0.12] pt-8"
        >
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <p className="font-mono text-xs tracking-wide text-[#888888]">
              {t.footer.copyright}
            </p>

            <a
              href="#home"
              aria-label={t.footer.backToTop}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.14] bg-[#141414] px-3 py-1.5 font-mono text-xs text-[#e5e5e5] transition-colors hover:border-white/35 hover:text-white"
            >
              <LangTypeText text={t.footer.backToTop} />
              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}

export default ContactSection;
