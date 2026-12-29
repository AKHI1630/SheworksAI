import React from 'react';
import { Link } from 'react-router-dom';
import { BrandMark } from './BrandMark';
import { MugguDivider } from './MugguDecor';
import { MapPin, HeartHandshake } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="relative mt-20 border-t border-cream-300/90 bg-cream-50/90 paper-grain">
      <div className="mx-auto max-w-7xl px-4 pt-12 pb-10 sm:px-6 lg:px-8">
        <div className="flex justify-center mb-10">
          <MugguDivider className="w-44 sm:w-52 h-auto" />
        </div>

        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <BrandMark size="md" showTagline />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-muted">
              A Telugu-first business companion designed for rural women entrepreneurs across
              Andhra Pradesh — helping start, run, and grow small home-based businesses with clarity
              and warmth.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3 text-xs font-medium text-ink-soft">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sage-100 px-3 py-1.5 text-sage-700">
                <MapPin className="h-3.5 w-3.5" />
                Andhra Pradesh, India
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-peach-100 px-3 py-1.5 text-peach-600">
                <HeartHandshake className="h-3.5 w-3.5" />
                Phase 1 Frontend Prototype
              </span>
            </div>
          </div>

          <div className="md:col-span-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-ink-muted">
              Business Pillars
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm font-medium text-ink-soft">
              <li>
                <Link to="/start" className="hover:text-peach-600 transition-colors">
                  Start a Business (మొదలుపెట్టండి)
                </Link>
              </li>
              <li>
                <Link to="/run" className="hover:text-sage-600 transition-colors">
                  Manage Business (నడపండి)
                </Link>
              </li>
              <li>
                <Link to="/grow" className="hover:text-ochre-500 transition-colors">
                  Grow Business (ఎదగండి)
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h4 className="text-xs font-bold uppercase tracking-widest text-ink-muted">
              Explore Workspace
            </h4>
            <div className="mt-4 grid grid-cols-2 gap-2.5 text-sm font-medium text-ink-soft">
              <Link to="/" className="hover:text-sage-600 transition-colors">
                Home
              </Link>
              <Link to="/dashboard" className="hover:text-sage-600 transition-colors">
                Dashboard
              </Link>
              <Link to="/reports" className="hover:text-sage-600 transition-colors">
                Business Reports
              </Link>
              <Link to="/settings" className="hover:text-sage-600 transition-colors">
                Settings
              </Link>
            </div>
            <p className="mt-5 rounded-2xl border border-cream-300 bg-white/80 p-3.5 text-xs leading-relaxed text-ink-muted">
              Sample data is displayed across the workspace in Phase 1. Voice AI, backend storage,
              and PDF exports will connect in upcoming phases.
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-cream-300/80 pt-6 text-xs text-ink-muted sm:flex-row">
          <p>© {new Date().getFullYear()} SheWorks AI. Built for the hackathon prototype.</p>
          <p className="font-telugu text-ink-soft">మహిళా వ్యాపారవేత్తలకు నమ్మకమైన తోడు</p>
        </div>
      </div>
    </footer>
  );
}
