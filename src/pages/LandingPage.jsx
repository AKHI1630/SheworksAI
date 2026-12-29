import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Mic,
  Sparkles,
  ClipboardCheck,
  TrendingUp,
  Smartphone,
  ShieldCheck,
  Languages,
  HeartHandshake,
  Clock,
  FileText,
} from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { AudioWave, VoiceArcs } from '../components/AudioWave';
import { MugguCorner, MugguDivider, MugguSideOrnament } from '../components/MugguDecor';
import heroEntrepreneur from '../assets/hero-entrepreneur.png';
import womanTailoring from '../assets/woman-tailoring.png';
import womanSnacks from '../assets/woman-snacks.png';
import womanPickles from '../assets/woman-pickles.png';
import womanGrowing from '../assets/woman-growing.png';

const PILLARS = [
  {
    key: 'START',
    telugu: 'మొదలుపెట్టండి',
    title: 'Start a Business',
    subtitle: 'Plan confidently from your skills and budget',
    description:
      'Explore realistic home-based businesses like pickles, tailoring, and snacks with clear starter budgets and simple launch checklists.',
    to: '/start',
    cta: 'Explore Start Guide',
    image: womanPickles,
    imageAlt: 'Woman entrepreneur holding a glass jar of homemade mango pickle',
    surface: 'bg-peach-50/90 border-peach-200/90 hover:border-peach-300',
    badge: 'bg-peach-100 text-peach-600',
    accentText: 'text-peach-600',
  },
  {
    key: 'RUN',
    telugu: 'నడపండి',
    title: 'Run Daily Business',
    subtitle: 'Simple daily sales, received money, and expense summaries',
    description:
      'Track what you sold, money received via cash or UPI, and daily supply costs — without confusing ledgers or spreadsheets.',
    to: '/run',
    cta: 'Manage Daily Records',
    image: womanTailoring,
    imageAlt: 'Woman tailor stitching fabric on a classic sewing machine',
    surface: 'bg-sage-50/90 border-sage-200/90 hover:border-sage-300',
    badge: 'bg-sage-100 text-sage-700',
    accentText: 'text-sage-600',
  },
  {
    key: 'GROW',
    telugu: 'ఎదగండి',
    title: 'Grow With Guidance',
    subtitle: 'Practical ideas tailored to your steady rhythm',
    description:
      'Notice peak selling days, understand recurring costs, and review simple business summaries that help you expand steadily.',
    to: '/grow',
    cta: 'See Growth Insights',
    image: womanGrowing,
    imageAlt: 'Woman entrepreneur reviewing her business notebook and phone beside a green plant',
    surface: 'bg-ochre-50/90 border-ochre-200/90 hover:border-ochre-300',
    badge: 'bg-ochre-100 text-ochre-500',
    accentText: 'text-ochre-500',
  },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    telugu: 'తెలుగులో చెప్పండి',
    title: 'Speak or tap in Telugu',
    description:
      'Choose Telugu, Tenglish, or English. Designed around everyday conversation — the way women naturally talk about orders and costs.',
    icon: Mic,
    tone: 'bg-peach-100 text-peach-600',
  },
  {
    step: '02',
    telugu: 'రోజువారీ లెక్కలు సులభంగా',
    title: 'See your day clearly',
    description:
      'View today’s sales, money received, and expenses organized into warm, readable cards instead of crowded accounting tables.',
    icon: ClipboardCheck,
    tone: 'bg-sage-100 text-sage-600',
  },
  {
    step: '03',
    telugu: 'మంచి నిర్ణయాలు తీసుకోండి',
    title: 'Take practical next steps',
    description:
      'Review gentle insights on best-selling days, starter categories, and monthly reports to keep every rupee working harder.',
    icon: TrendingUp,
    tone: 'bg-ochre-100 text-ochre-500',
  },
];

const BENEFITS = [
  {
    icon: Languages,
    title: 'Telugu-first comfort',
    description: 'Supports Telugu, English, and Tenglish preferences so every screen feels familiar from day one.',
    tone: 'bg-peach-100 text-peach-600',
  },
  {
    icon: Smartphone,
    title: 'Made for everyday phones',
    description: 'Large touch targets, soft readable contrast, and calm layouts that work comfortably on mobile and desktop.',
    tone: 'bg-sage-100 text-sage-600',
  },
  {
    icon: Clock,
    title: 'Saves daily tracking time',
    description: 'Quick daily summaries replace scattered paper notes with a clear view of sales, received money, and costs.',
    tone: 'bg-ochre-100 text-ochre-500',
  },
  {
    icon: ShieldCheck,
    title: 'Clarity without jargon',
    description: 'Plain business words — sold, received, spent, and profit — designed for first-time entrepreneurs.',
    tone: 'bg-slateb-100 text-slateb-600',
  },
  {
    icon: FileText,
    title: 'Ready for monthly summaries',
    description: 'Organizes business history cleanly for family planning, progress reviews, and future PDF report exports.',
    tone: 'bg-peach-100 text-peach-600',
  },
  {
    icon: HeartHandshake,
    title: 'Rooted in Andhra Pradesh',
    description: 'Built around real local ventures: avakaya pickles, blouse tailoring, festival snacks, and home crafts.',
    tone: 'bg-sage-100 text-sage-600',
  },
];

export default function LandingPage() {
  return (
    <div className="pb-6">
      {/* =================================================================
          HERO — Faithfully adapted from the attached reference illustration
         ================================================================= */}
      <section className="mx-auto max-w-7xl px-3 pt-4 sm:px-6 sm:pt-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2rem] sm:rounded-[2.5rem] border border-cream-300/90 bg-gradient-to-b from-cream-50 via-[#FCF8EF] to-[#F7F1E5] shadow-soft paper-grain">
          {/* Traditional Andhra muggu corner & border ornaments matching reference */}
          <MugguCorner className="pointer-events-none absolute top-2 left-2 w-20 h-20 sm:w-28 sm:h-28 lg:w-32 lg:h-32" />
          <MugguCorner
            flipX
            className="pointer-events-none absolute top-2 right-2 w-20 h-20 sm:w-28 sm:h-28 lg:w-32 lg:h-32"
          />
          <MugguCorner
            flipY
            className="pointer-events-none absolute bottom-2 left-2 w-20 h-20 sm:w-28 sm:h-28 lg:w-32 lg:h-32 opacity-75"
          />
          <MugguCorner
            flipX
            flipY
            className="pointer-events-none absolute bottom-2 right-2 w-20 h-20 sm:w-28 sm:h-28 lg:w-32 lg:h-32 opacity-75"
          />
          <MugguSideOrnament className="pointer-events-none hidden md:block absolute left-3 top-1/2 -translate-y-1/2 w-7 h-24 opacity-60" />
          <MugguSideOrnament className="pointer-events-none hidden md:block absolute right-3 top-1/2 -translate-y-1/2 w-7 h-24 opacity-60" />

          {/* Soft ambient warm glow behind center entrepreneur */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2 h-[360px] w-[360px] sm:h-[480px] sm:w-[480px] rounded-full bg-peach-200/25 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-[12%] top-[24%] h-[220px] w-[220px] rounded-full bg-sage-200/25 blur-3xl"
          />

          <div className="relative z-10 px-5 pt-10 pb-8 sm:px-10 sm:pt-12 lg:px-14 lg:pt-14 lg:pb-6">
            {/* Top row: Brand Lockup & Headline mirroring reference composition */}
            <div className="grid items-center gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7 text-center lg:text-left animate-fade-up">
                <div className="inline-flex items-center gap-2 rounded-full border border-peach-200 bg-white/85 px-3.5 py-1.5 text-xs font-semibold text-peach-600 shadow-sm mb-4">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Telugu-first AI companion for Andhra Pradesh</span>
                </div>

                <div className="flex justify-center lg:justify-start">
                  <BrandMark size="lg" showTagline />
                </div>

                <h1 className="sr-only">SheWorks AI — Start, Run, Grow</h1>

                <p className="mx-auto lg:mx-0 mt-5 max-w-xl text-base leading-relaxed text-ink-soft sm:text-lg">
                  A warm, voice-friendly business assistant helping rural women entrepreneurs start
                  home businesses, track daily sales with ease, and grow with practical guidance.
                </p>

                <div className="mt-7 flex flex-wrap items-center justify-center lg:justify-start gap-3.5">
                  <Link to="/assistant" className="btn-primary px-7 py-3.5 text-[15px]">
                    <span>Get Started</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <a href="#pillars" className="btn-secondary px-7 py-3.5 text-[15px]">
                    Explore Features
                  </a>
                </div>
              </div>

              {/* Right quiet pill card on desktop showing live voice greeting preview */}
              <div className="hidden lg:flex lg:col-span-5 justify-end animate-fade-up stagger-1">
                <div className="max-w-xs rounded-3xl border border-cream-300/90 bg-white/80 backdrop-blur-sm p-5 shadow-soft">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-sage-100 text-sage-600">
                      <Mic className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-xs font-bold text-ink">Voice-first Experience</p>
                      <p className="text-[11px] text-ink-muted">Telugu • English • Tenglish</p>
                    </div>
                  </div>
                  <p className="mt-3.5 rounded-2xl bg-cream-100/90 border border-cream-200 px-3.5 py-2.5 font-telugu text-[13px] leading-relaxed text-ink-soft">
                    “ఈరోజు 6 మామిడి ఆవకాయ జాడీలు అమ్మాను. ఖర్చు ₹840 అయింది.”
                  </p>
                  <div className="mt-3 flex items-center justify-between text-[11px] font-medium text-ink-muted">
                    <span>Sample Telugu prompt</span>
                    <AudioWave variant="sage" compact barWidth={3} />
                  </div>
                </div>
              </div>
            </div>

            {/* ============================================================
                PANORAMIC THREE-ENTREPRENEUR TABLEAU (Reference Centerpiece)
               ============================================================ */}
            <div className="relative mt-8 sm:mt-10 lg:mt-4">
              {/* Desktop & Tablet Tableau */}
              <div className="hidden md:grid md:grid-cols-12 items-end gap-2 lg:gap-4 min-h-[340px] lg:min-h-[410px]">
                {/* Left: Woman Tailoring */}
                <div className="col-span-4 flex flex-col items-start justify-end pb-4 lg:pb-8 animate-fade-up stagger-2">
                  <div className="relative w-full max-w-[310px] lg:max-w-[340px]">
                    <img
                      src={womanTailoring}
                      alt="Indian woman entrepreneur stitching fabric on a sewing machine"
                      className="w-full h-auto object-contain select-none drop-shadow-[0_14px_24px_rgba(23,43,58,0.11)] animate-float-alt"
                    />
                  </div>
                </div>

                {/* Center: Hero Woman Speaking on Phone + Mango Pickle Jars + Flanking Waves */}
                <div className="col-span-4 relative flex items-end justify-center animate-fade-up stagger-1">
                  {/* Left sage waveform bars matching reference */}
                  <div className="pointer-events-none hidden lg:flex absolute -left-16 xl:-left-20 top-[30%] z-0">
                    <AudioWave variant="sage" barWidth={4} />
                  </div>

                  {/* Curved voice arcs between smartphone & face */}
                  <div className="pointer-events-none absolute left-[28%] top-[24%] z-20 w-10 lg:w-12 opacity-90">
                    <VoiceArcs />
                  </div>

                  {/* Main Hero Illustration */}
                  <div className="relative z-10 w-full max-w-[340px] lg:max-w-[400px]">
                    <img
                      src={heroEntrepreneur}
                      alt="Smiling Indian woman entrepreneur speaking into her smartphone beside jars of mango pickle"
                      className="w-full h-auto object-contain select-none drop-shadow-[0_18px_28px_rgba(23,43,58,0.13)] animate-float-slow"
                    />
                  </div>

                  {/* Right warm peach/terracotta waveform bars matching reference */}
                  <div className="pointer-events-none hidden lg:flex absolute -right-14 xl:-right-20 top-[26%] z-0">
                    <AudioWave variant="peach" barWidth={4} />
                  </div>
                </div>

                {/* Right: Woman Packing Traditional Snacks */}
                <div className="col-span-4 flex flex-col items-end justify-end pb-4 lg:pb-8 animate-fade-up stagger-3">
                  <div className="relative w-full max-w-[310px] lg:max-w-[340px]">
                    <img
                      src={womanSnacks}
                      alt="Indian woman entrepreneur packing crispy traditional snacks into pouches"
                      className="w-full h-auto object-contain select-none drop-shadow-[0_14px_24px_rgba(23,43,58,0.11)] animate-float-delayed"
                    />
                  </div>
                </div>
              </div>

              {/* Mobile Tableau (clean, balanced, zero crowding) */}
              <div className="md:hidden flex flex-col items-center">
                <div className="relative flex items-center justify-center w-full">
                  <div className="pointer-events-none absolute left-1 top-[36%] opacity-85">
                    <AudioWave variant="sage" compact barWidth={3} />
                  </div>
                  <img
                    src={heroEntrepreneur}
                    alt="Smiling Indian woman entrepreneur speaking into her smartphone beside jars of mango pickle"
                    className="relative z-10 w-[82%] max-w-[310px] h-auto object-contain select-none drop-shadow-[0_14px_22px_rgba(23,43,58,0.12)] animate-float-slow"
                  />
                  <div className="pointer-events-none absolute right-1 top-[32%] opacity-85">
                    <AudioWave variant="peach" compact barWidth={3} />
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 w-full">
                  <div className="rounded-3xl bg-white/80 border border-cream-300/80 p-3 text-center shadow-card">
                    <img
                      src={womanTailoring}
                      alt="Woman tailoring"
                      className="mx-auto h-28 w-auto object-contain"
                    />
                    <p className="mt-1.5 text-xs font-bold text-ink">Tailoring</p>
                    <p className="font-telugu text-[10px] text-ink-muted">టైలరింగ్</p>
                  </div>
                  <div className="rounded-3xl bg-white/80 border border-cream-300/80 p-3 text-center shadow-card">
                    <img
                      src={womanSnacks}
                      alt="Woman packing snacks"
                      className="mx-auto h-28 w-auto object-contain"
                    />
                    <p className="mt-1.5 text-xs font-bold text-ink">Snacks</p>
                    <p className="font-telugu text-[10px] text-ink-muted">పిండివంటలు</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom center delicate muggu ornament matching reference */}
            <div className="mt-4 flex justify-center">
              <MugguDivider className="w-36 sm:w-44 h-auto opacity-80" />
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          START • RUN • GROW PILLARS
         ================================================================= */}
      <section id="pillars" className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8 scroll-mt-24">
        <div className="mx-auto max-w-2xl text-center">
          <span className="pill-badge bg-sage-100 text-sage-700">
            Three Clear Journeys
          </span>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Start, Run, and Grow — at your own pace
          </h2>
          <p className="mt-2 font-telugu text-base font-medium text-peach-600">
            మొదలుపెట్టండి • నడపండి • ఎదగండి
          </p>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
            Every part of SheWorks AI is designed to guide women from their very first business idea
            to steady daily management and confident growth.
          </p>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {PILLARS.map((pillar) => (
            <article
              key={pillar.key}
              className={`group flex flex-col justify-between overflow-hidden rounded-[2rem] border p-6 sm:p-7 shadow-card transition-all duration-300 hover:shadow-lift hover:-translate-y-1 ${pillar.surface}`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className={`pill-badge ${pillar.badge}`}>
                    {pillar.key}
                  </span>
                  <span className={`font-telugu text-sm font-semibold ${pillar.accentText}`}>
                    {pillar.telugu}
                  </span>
                </div>

                {/* Sticker-style illustration frame */}
                <div className="mt-5 flex h-52 items-center justify-center rounded-3xl bg-white/80 border border-white/90 p-3 shadow-inner overflow-hidden">
                  <img
                    src={pillar.image}
                    alt={pillar.imageAlt}
                    className="h-48 w-auto object-contain select-none transition-transform duration-500 group-hover:scale-105 drop-shadow-[0_10px_18px_rgba(23,43,58,0.09)]"
                  />
                </div>

                <h3 className="mt-6 text-2xl font-bold text-ink">{pillar.title}</h3>
                <p className={`mt-1 text-sm font-semibold ${pillar.accentText}`}>
                  {pillar.subtitle}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                  {pillar.description}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-cream-300/70">
                <Link
                  to={pillar.to}
                  className="inline-flex items-center gap-2 text-sm font-bold text-ink hover:text-sage-600 transition-colors"
                >
                  <span>{pillar.cta}</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* =================================================================
          HOW IT WORKS
         ================================================================= */}
      <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2.25rem] border border-cream-300/90 bg-cream-50/95 paper-grain px-6 py-12 sm:px-10 sm:py-16 shadow-card">
          <MugguCorner className="pointer-events-none absolute top-0 left-0 w-24 h-24 opacity-50" />
          <MugguCorner
            flipX
            className="pointer-events-none absolute top-0 right-0 w-24 h-24 opacity-50"
          />

          <div className="relative z-10 mx-auto max-w-2xl text-center">
            <span className="pill-badge bg-peach-100 text-peach-600">
              How It Works
            </span>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Simple as a conversation with a trusted friend
            </h2>
            <p className="mt-3 text-sm text-ink-muted sm:text-base">
              No training manuals required. Move cleanly from spoken notes to organised business
              clarity in three gentle steps.
            </p>
          </div>

          <div className="relative z-10 mt-12 grid gap-6 md:grid-cols-3">
            {HOW_IT_WORKS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="cream-card-hover relative p-6 sm:p-7 flex flex-col"
                >
                  <div className="flex items-center justify-between">
                    <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${item.tone}`}>
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="font-display text-3xl font-bold text-cream-400">
                      {item.step}
                    </span>
                  </div>
                  <p className="mt-5 font-telugu text-xs font-semibold text-peach-600">
                    {item.telugu}
                  </p>
                  <h3 className="mt-1 text-xl font-bold text-ink">{item.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =================================================================
          BENEFITS
         ================================================================= */}
      <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-4">
            <span className="pill-badge bg-ochre-100 text-ochre-500">
              Why SheWorks AI
            </span>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Built with warmth, dignity, and everyday practicality
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
              Unlike intimidating corporate dashboards, every screen uses calm colours, natural
              language, and illustrations reflecting real women entrepreneurs of Andhra Pradesh.
            </p>
            <div className="mt-6 flex items-center gap-4">
              <Link to="/dashboard" className="btn-primary">
                Preview Dashboard
              </Link>
              <Link
                to="/settings"
                className="text-sm font-semibold text-ink-soft hover:text-sage-600 transition-colors"
              >
                Try Language Options →
              </Link>
            </div>
          </div>

          <div className="lg:col-span-8 grid gap-4 sm:grid-cols-2">
            {BENEFITS.map((benefit) => {
              const Icon = benefit.icon;
              return (
                <div key={benefit.title} className="cream-card-hover p-5 sm:p-6">
                  <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ${benefit.tone}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-ink">{benefit.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                    {benefit.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =================================================================
          FINAL WARM CTA BAND
         ================================================================= */}
      <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2.25rem] border border-sage-200 bg-gradient-to-br from-sage-600 via-[#2A6260] to-[#1D4746] px-6 py-12 sm:px-12 sm:py-14 text-white shadow-lift">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-peach-300/20 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-12 -bottom-12 h-56 w-56 rounded-full bg-sage-300/20 blur-3xl"
          />

          <div className="relative z-10 flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <p className="font-telugu text-sm font-medium text-peach-200">
                మీ వ్యాపార ప్రయాణాన్ని ఈరోజే మొదలుపెట్టండి
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                Ready to explore the SheWorks AI workspace?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-sage-100 sm:text-base">
                Browse the interactive Phase 1 prototype with sample sales statistics, business
                starter categories, daily tracking previews, and language settings.
              </p>
            </div>
            <div className="flex flex-wrap gap-3.5 shrink-0">
              <Link
                to="/assistant"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-cream-50 px-7 py-3.5 text-sm font-bold text-ink shadow-soft transition-all hover:bg-white hover:-translate-y-0.5"
              >
                <span>Get Started</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/start"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition-all hover:bg-white/20"
              >
                View Starter Ideas
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
