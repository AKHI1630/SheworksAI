import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  CheckCircle2,
  Clock,
  Wallet,
  TrendingUp,
  Info,
  ArrowRight,
  Compass,
} from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { STARTER_BUSINESS_CATEGORIES } from '../data/starterBusinesses';
import womanPickles from '../assets/woman-pickles.png';
import womanTailoring from '../assets/woman-tailoring.png';
import womanSnacks from '../assets/woman-snacks.png';

const CATEGORY_IMAGES = {
  pickles: womanPickles,
  tailoring: womanTailoring,
  snacks: womanSnacks,
};

const ACCENT_STYLES = {
  peach: {
    card: 'bg-peach-50/75 border-peach-200 hover:border-peach-300',
    badge: 'bg-peach-100 text-peach-600',
    text: 'text-peach-600',
    dot: 'bg-peach-400',
  },
  ochre: {
    card: 'bg-ochre-50/80 border-ochre-200 hover:border-ochre-300',
    badge: 'bg-ochre-100 text-ochre-500',
    text: 'text-ochre-500',
    dot: 'bg-ochre-400',
  },
  slateb: {
    card: 'bg-slateb-50/85 border-slateb-200 hover:border-slateb-400/50',
    badge: 'bg-slateb-100 text-slateb-600',
    text: 'text-slateb-600',
    dot: 'bg-slateb-400',
  },
};

export default function StartBusinessPage() {
  const [selectedBudget, setSelectedBudget] = useState('₹3,000 – ₹8,000');
  const [selectedSkill, setSelectedSkill] = useState('Cooking & Pickles');
  const [savedNotice, setSavedNotice] = useState(false);

  const handlePlanRequest = (e) => {
    e.preventDefault();
    setSavedNotice(true);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <PageHeader
        badge="START • మొదలుపెట్టండి"
        badgeClass="bg-peach-100 text-peach-600"
        title="Start a Small Business"
        telugu="మీ నైపుణ్యం మరియు బడ్జెట్‌కు తగిన వ్యాపారాన్ని ప్రారంభించండి"
        description="Explore trusted home-based business ideas tailored for women across Andhra Pradesh. Compare realistic starting budgets, daily time commitments, and key preparation steps."
        illustration={womanPickles}
        illustrationAlt="Indian woman entrepreneur holding a glass jar of mango pickle"
        actions={
          <Link to="/dashboard" className="btn-secondary">
            Back to Dashboard
          </Link>
        }
      />

      {/* Category Cards: Pickles, Tailoring, Snacks */}
      <section>
        <div className="mb-5">
          <h2 className="text-2xl font-bold text-ink">Popular Starter Categories</h2>
          <p className="mt-1 text-sm text-ink-muted">
            Three proven, practical micro-business paths inspired by rural women entrepreneurs.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {STARTER_BUSINESS_CATEGORIES.map((cat) => {
            const style = ACCENT_STYLES[cat.accent] || ACCENT_STYLES.peach;
            return (
              <article
                key={cat.id}
                className={`group flex flex-col justify-between rounded-[2rem] border p-6 shadow-card transition-all duration-300 hover:shadow-lift hover:-translate-y-1 ${style.card}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className={`pill-badge ${style.badge}`}>{cat.badge}</span>
                  </div>

                  <div className="mt-4 flex h-48 items-center justify-center rounded-3xl bg-white/85 border border-white p-3">
                    <img
                      src={CATEGORY_IMAGES[cat.id]}
                      alt={cat.title}
                      className="h-44 w-auto object-contain transition-transform duration-500 group-hover:scale-105 drop-shadow-[0_10px_18px_rgba(23,43,58,0.1)]"
                    />
                  </div>

                  <h3 className="mt-5 text-2xl font-bold text-ink">{cat.title}</h3>
                  <p className={`mt-0.5 font-telugu text-xs font-semibold ${style.text}`}>
                    {cat.telugu}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-ink-muted">{cat.description}</p>

                  {/* Practical metrics */}
                  <div className="mt-5 space-y-2.5 rounded-2xl bg-white/80 border border-cream-200 p-4 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-ink-muted">
                        <Wallet className="h-3.5 w-3.5" /> Starting Budget
                      </span>
                      <span className="font-bold text-ink">{cat.budgetRange}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-ink-muted">
                        <Clock className="h-3.5 w-3.5" /> Daily Time
                      </span>
                      <span className="font-bold text-ink">{cat.timeNeeded}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-ink-muted">
                        <TrendingUp className="h-3.5 w-3.5" /> Margin Guide
                      </span>
                      <span className={`font-bold ${style.text}`}>{cat.marginNote}</span>
                    </div>
                  </div>

                  {/* Checklist */}
                  <ul className="mt-4 space-y-2">
                    {cat.highlights.map((item) => (
                      <li key={item} className="flex items-center gap-2 text-xs font-medium text-ink-soft">
                        <CheckCircle2 className={`h-4 w-4 shrink-0 ${style.text}`} />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-4 border-t border-cream-300/60">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedBudget(cat.budgetRange);
                      setSelectedSkill(cat.title);
                      setSavedNotice(false);
                      document.getElementById('recommendation-placeholder')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-2 text-sm font-bold text-ink hover:text-sage-600 transition-colors"
                  >
                    <span>Select for planning preview</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Placeholder for Budget & Skill-based Recommendations */}
      <section
        id="recommendation-placeholder"
        className="cream-card p-6 sm:p-8 scroll-mt-24"
      >
        <div className="grid gap-8 lg:grid-cols-12 items-start">
          <div className="lg:col-span-5">
            <span className="pill-badge bg-sage-100 text-sage-700 mb-3">
              <Compass className="h-3.5 w-3.5" /> Coming in Phase 2
            </span>
            <h2 className="text-2xl font-bold text-ink">
              Budget &amp; Skill-Based Recommendations
            </h2>
            <p className="mt-1 font-telugu text-sm font-medium text-peach-600">
              మీ బడ్జెట్ మరియు నైపుణ్యం ఆధారంగా వ్యాపార సూచనలు
            </p>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted">
              In the next phase, SheWorks AI will match your available budget, daily hours, and
              local village demand to suggest personalised starter plans in Telugu voice and text.
            </p>

            <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-peach-200 bg-peach-50/70 p-4 text-xs text-ink-soft">
              <Info className="h-4 w-4 shrink-0 text-peach-600 mt-0.5" />
              <p>
                <strong>Phase 1 Placeholder:</strong> No AI recommendations are generated yet. You
                can explore the input form layout here to preview how the experience will work.
              </p>
            </div>
          </div>

          <form
            onSubmit={handlePlanRequest}
            className="lg:col-span-7 rounded-3xl border border-dashed border-cream-400 bg-cream-50/90 p-5 sm:p-6 space-y-4"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="skill-select"
                  className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1.5"
                >
                  Primary Skill / Interest
                </label>
                <select
                  id="skill-select"
                  value={selectedSkill}
                  onChange={(e) => {
                    setSelectedSkill(e.target.value);
                    setSavedNotice(false);
                  }}
                  className="w-full rounded-2xl border border-cream-300 bg-white px-4 py-3 text-sm font-medium text-ink focus:border-sage-400 focus:outline-none focus:ring-2 focus:ring-sage-200"
                >
                  <option>Cooking &amp; Pickles</option>
                  <option>Homemade Pickles</option>
                  <option>Tailoring &amp; Alterations</option>
                  <option>Traditional Snacks</option>
                  <option>Handicrafts &amp; Pooja Items</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="budget-select"
                  className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1.5"
                >
                  Available Starting Budget
                </label>
                <select
                  id="budget-select"
                  value={selectedBudget}
                  onChange={(e) => {
                    setSelectedBudget(e.target.value);
                    setSavedNotice(false);
                  }}
                  className="w-full rounded-2xl border border-cream-300 bg-white px-4 py-3 text-sm font-medium text-ink focus:border-sage-400 focus:outline-none focus:ring-2 focus:ring-sage-200"
                >
                  <option>₹2,500 – ₹7,000</option>
                  <option>₹3,000 – ₹8,000</option>
                  <option>₹5,000 – ₹18,000</option>
                  <option>Above ₹18,000</option>
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="hours-range"
                className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1.5"
              >
                Preferred Working Location
              </label>
              <div className="flex flex-wrap gap-2">
                {['From Home', 'Nearby Village Market', 'Kirana Shop Supply', 'Online / WhatsApp'].map(
                  (opt) => (
                    <span
                      key={opt}
                      className="rounded-full border border-cream-300 bg-white px-3.5 py-1.5 text-xs font-medium text-ink-soft"
                    >
                      {opt}
                    </span>
                  )
                )}
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
              <button type="submit" className="btn-primary">
                <Sparkles className="h-4 w-4" />
                <span>Preview Recommendation Slot</span>
              </button>
              <span className="text-xs text-ink-muted">AI integration planned for next phase</span>
            </div>

            {savedNotice && (
              <div className="rounded-2xl border border-sage-200 bg-sage-50 p-4 text-xs leading-relaxed text-sage-700 animate-fade-up">
                <strong>Preference captured (UI preview only):</strong> When AI planning is
                connected in Phase 2, tailored suggestions for <strong>{selectedSkill}</strong>{' '}
                within a budget of <strong>{selectedBudget}</strong> will appear right here.
              </div>
            )}
          </form>
        </div>
      </section>
    </div>
  );
}
