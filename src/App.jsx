import React from 'react';
import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { DailySummaryProvider } from './context/DailySummaryContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';
import LandingPage from './pages/LandingPage';
import AssistantPage from './pages/AssistantPage';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import StartBusinessPage from './pages/StartBusinessPage';
import ManageBusinessPage from './pages/ManageBusinessPage';
import GrowBusinessPage from './pages/GrowBusinessPage';
import ReportsPage from './pages/ReportsPage';
import SettingsPage from './pages/SettingsPage';

function AppShell() {
  return (
    <div className="flex min-h-screen flex-col bg-cream-100 text-ink">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <LanguageProvider>
        <DailySummaryProvider>
          <ScrollToTop />
          <Routes>
            {/* Dedicated minimal voice-first layout (no global Navbar or Footer) */}
            <Route path="/assistant" element={<AssistantPage />} />

            {/* Existing global shell preserved for all other pages */}
            <Route element={<AppShell />}>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage initialMode="login" />} />
              <Route path="/signup" element={<LoginPage initialMode="signup" />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/start" element={<StartBusinessPage />} />
              <Route path="/run" element={<ManageBusinessPage />} />
              <Route path="/grow" element={<GrowBusinessPage />} />
              <Route path="/reports" element={<ReportsPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </DailySummaryProvider>
      </LanguageProvider>
    </AuthProvider>
  );
}
