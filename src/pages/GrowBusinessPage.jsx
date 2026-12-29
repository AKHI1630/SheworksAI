import React from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  TrendingUp,
  Target,
  Lightbulb,
  Info,
  ArrowRight,
  CalendarCheck2,
} from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { GROWTH_INSIGHTS } from '../data/mockData';
import womanGrowing from '../assets/woman-growing.png';

const TONES = {
  peach: 'bg-peach-100 text-peach-600 border-peach-200',
  sage: 'bg-sage-100 text-sage-700 border-sage-200',
  ochre: 'bg-ochre-100 text-ochre-500 border-ochre-200',
};

const PROGRESS_MILESTONES = [
  { label: 'Consistent daily summary logging', progress: 78, bar: 'bg-sage-500' },
  { label: 'Repeat customer order share (sample)', progress: 62, bar: 'bg-peach-400' },
  { label: 'Monthly packaging cost awareness', progress: 45, bar: 'bg-ochre-400' },
];

export default function GrowBusinessPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <PageHeader
        badge="GROW • ఎదగండి"
        badgeClass="bg-ochre-100 text-ochre-500"
        title="Grow Your Business"
        telugu="ఆచరణాత్మక సూచనలతో మీ వ్యాపారాన్ని స్థిరంగా పెంచుకోండి"
        description="A calm advisor workspace designed to highlight simple patterns from your sales records and prepare clear suggestions without overwhelming charts or jargon."
        illustration={womanGrowing}
        illustrationAlt="Smiling Indian woman entrepreneur holding a notebook and smartphone next to a small potted sprout"
        actions={
          <Link to="/reports" className="btn-primary">
            <span>View Monthly Reports</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        }
      />

      {/* Sample Business Insights */}
      <section>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-2xl font-bold text-ink">Sample Business Insights</h2>
            <p className="text-sm text-ink-muted">
              Illustrative patterns derived from the sample pickle &amp; snacks dataset.
            </p>
          </div>
          <span className="pill-badge bg-cream-200 text-ink-soft">Static Sample Data</span>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {GROWTH_INSIGHTS.map((insight) => (
            <article key={insight.id} className="cream-card-hover p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`pill-badge border ${TONES[insight.accent] || TONES.sage}`}
                  >
                    {insight.tag}
                  </span>
                  <span className="font-telugu text-xs font-medium text-ink-muted">
                    {insight.telugu}
                  </span>
                </div>
                <p className="mt-5 font-display text-3xl font-bold text-ink">{insight.metric}</p>
                <h3 className="mt-2 text-lg font-bold leading-snug text-ink">{insight.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">{insight.summary}</p>
              </div>
              <div className="mt-5 pt-3 border-t border-cream-200 flex items-center gap-1.5 text-xs font-semibold text-sage-600">
                <Lightbulb className="h-3.5 w-3.5" />
                <span>Sample pattern card</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Placeholders for AI Advisor Suggestions & Progress Tracking */}
      <section className="grid gap-6 lg:grid-cols-12">
        {/* Progress Tracking Placeholder */}
        <div className="cream-card p-6 sm:p-8 lg:col-span-7">
          <div className="flex items-center justify-between gap-2 mb-2">
            <h2 className="text-xl font-bold text-ink">Progress Tracking</h2>
            <Target className="h-5 w-5 text-sage-600" />
          </div>
          <p className="text-sm text-ink-muted mb-6">
            Preview of simple, encouraging business habits tracked over time. Values below are
            static placeholders.
          </p>

          <div className="space-y-5">
            {PROGRESS_MILESTONES.map((goal) => (
              <div key={goal.label}>
                <div className="flex items-center justify-between text-xs font-semibold mb-2">
                  <span className="text-ink-soft">{goal.label}</span>
                  <span className="text-ink">{goal.progress}%</span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-cream-200">
                  <div
                    className={`h-full rounded-full ${goal.bar} transition-all duration-700`}
                    style={{ width: `${goal.progress}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-cream-200 bg-cream-50/90 p-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sage-100 text-sage-600">
                <CalendarCheck2 className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-ink">Weekly Check-in</p>
                <p className="text-[11px] text-ink-muted">Planned reminder slot</p>
              </div>
            </div>
            <div className="rounded-2xl border border-cream-200 bg-cream-50/90 p-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-ochre-100 text-ochre-500">
                <TrendingUp className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-ink">Festival Prep Planner</p>
                <p className="text-[11px] text-ink-muted">Sankranti &amp; seasonal slot</p>
              </div>
            </div>
          </div>
        </div>

        {/* AI Advisor Suggestions Placeholder */}
        <div className="cream-card border-dashed border-cream-400 bg-cream-50/85 p-6 sm:p-8 lg:col-span-5 flex flex-col justify-between">
          <div>
            <span className="pill-badge bg-peach-100 text-peach-600 mb-3">
              <Sparkles className="h-3.5 w-3.5" /> Phase 2 Integration
            </span>
            <h2 className="text-xl font-bold text-ink">Telugu AI Business Advisor</h2>
            <p className="mt-1 font-telugu text-sm text-peach-600">
              మీ వ్యాపార ప్రశ్నలకు సులభమైన సలహాలు
            </p>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted">
              A conversational Telugu-first guidance panel will live here once AI integration is
              built. For Phase 1, no fake AI answers are generated.
            </p>

            <div className="mt-5 space-y-2.5">
              {[
                'Seasonal demand & stocking suggestions',
                'Simple pricing ideas for new pickle or snack packs',
                'Gentle reminders for pending customer collections',
              ].map((placeholder) => (
                <div
                  key={placeholder}
                  className="rounded-2xl border border-cream-300/80 bg-white px-4 py-3 text-xs font-medium text-ink-soft"
                >
                  {placeholder}
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 flex items-start gap-2.5 rounded-2xl bg-sage-50 border border-sage-200 p-3.5 text-xs text-sage-700">
            <Info className="h-4 w-4 shrink-0 mt-0.5" />
            <span>
              Phase 1 displays the UI structure only. Real advisor responses will connect in the
              backend integration phase.
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
