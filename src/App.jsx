import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { DailySummaryProvider } from './context/DailySummaryContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';
import LandingPage from './pages/LandingPage';
import DashboardPage from './pages/DashboardPage';
import StartBusinessPage from './pages/StartBusinessPage';
import ManageBusinessPage from './pages/ManageBusinessPage';
import GrowBusinessPage from './pages/GrowBusinessPage';
import ReportsPage from './pages/ReportsPage';
import SettingsPage from './pages/SettingsPage';

export default function App() {
  return (
    <DailySummaryProvider>
      <div className="flex min-h-screen flex-col bg-cream-100 text-ink">
        <ScrollToTop />
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/start" element={<StartBusinessPage />} />
            <Route path="/run" element={<ManageBusinessPage />} />
            <Route path="/grow" element={<GrowBusinessPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </DailySummaryProvider>
  );
}
