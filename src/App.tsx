import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { PersistentPlayer } from './components/PersistentPlayer';
import { WhatsAppFab } from './components/WhatsAppFab';
import { AudioPlayerProvider } from './context/AudioPlayerContext';
import {
  DEFAULT_COMMUNITY_POSTS,
  DEFAULT_NEWS,
  DEFAULT_PROGRAMS,
  DEFAULT_SPONSORS,
  DEFAULT_STATION_CONFIG,
} from './data/seedData';
import { AdminPanelPage } from './pages/AdminPanelPage';
import { AdvertisersPage } from './pages/AdvertisersPage';
import { CommunityWallPage } from './pages/CommunityWallPage';
import { ContactPrivacyPage } from './pages/ContactPrivacyPage';
import { HomePage } from './pages/HomePage';
import { LivePage } from './pages/LivePage';
import { NewsPage } from './pages/NewsPage';
import { SchedulePage } from './pages/SchedulePage';
import { SongRequestPage } from './pages/SongRequestPage';
import {
  fetchActiveSponsors,
  fetchApprovedCommunityPosts,
  fetchPublicPrograms,
  fetchPublishedNews,
  fetchStationConfig,
} from './services/radioService';
import type {
  CommunityPost,
  NavSection,
  NewsItem,
  Program,
  Sponsor,
  StationConfig,
} from './types/radio';
import { findCurrentAndNextProgram } from './utils/radioLogic';

const VALID_SECTIONS: NavSection[] = [
  'inicio',
  'ao-vivo',
  'programacao',
  'pedir-musica',
  'oracoes',
  'testemunhos',
  'noticias',
  'anuncie',
  'contato',
  'privacidade',
  'admin',
];

function readSectionFromHash(): NavSection {
  const raw = window.location.hash.replace('#', '') as NavSection;
  return VALID_SECTIONS.includes(raw) ? raw : 'inicio';
}

function AppContent() {
  const [activeSection, setActiveSection] = useState<NavSection>(() => readSectionFromHash());
  const [stationConfig, setStationConfig] = useState<StationConfig>(DEFAULT_STATION_CONFIG);
  const [programs, setPrograms] = useState<Program[]>(DEFAULT_PROGRAMS);
  const [communityPosts, setCommunityPosts] = useState<CommunityPost[]>(DEFAULT_COMMUNITY_POSTS);
  const [news, setNews] = useState<NewsItem[]>(DEFAULT_NEWS);
  const [sponsors, setSponsors] = useState<Sponsor[]>(DEFAULT_SPONSORS);
  const [now, setNow] = useState<Date>(() => new Date());

  const loadPublicData = useCallback(async () => {
    try {
      const [cfg, progs, posts, newsRes, sponRes] = await Promise.all([
        fetchStationConfig(),
        fetchPublicPrograms(),
        fetchApprovedCommunityPosts(),
        fetchPublishedNews(),
        fetchActiveSponsors(),
      ]);
      setStationConfig(cfg);
      setPrograms(progs.items);
      setCommunityPosts(posts.items);
      setNews(newsRes.items);
      setSponsors(sponRes.items);
    } catch {
      // Keep default fallback content if initial network/Firestore fetch is unavailable
    }
  }, []);

  useEffect(() => {
    void loadPublicData();
  }, [loadPublicData]);

  // Refresh live schedule slot every 60s
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setActiveSection(readSectionFromHash());
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleNavigate = useCallback((section: NavSection) => {
    setActiveSection(section);
    window.location.hash = section;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handlePostPrayIncremented = useCallback((postId: string) => {
    setCommunityPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, prayCount: p.prayCount + 1 } : p)),
    );
  }, []);

  const { current: currentProgram, next: nextProgram } = useMemo(
    () => findCurrentAndNextProgram(programs, now),
    [programs, now],
  );

  return (
    <AudioPlayerProvider stationConfig={stationConfig} currentProgram={currentProgram}>
      <div className="min-h-screen flex flex-col bg-[#08152B] text-white">
        <Navbar activeSection={activeSection} onNavigate={handleNavigate} />

        <main className="flex-1">
          {activeSection === 'inicio' && (
            <HomePage
              stationConfig={stationConfig}
              programs={programs}
              currentProgram={currentProgram}
              nextProgram={nextProgram}
              news={news}
              sponsors={sponsors}
              onNavigate={handleNavigate}
            />
          )}
          {activeSection === 'ao-vivo' && (
            <LivePage
              stationConfig={stationConfig}
              currentProgram={currentProgram}
              nextProgram={nextProgram}
              onNavigate={handleNavigate}
            />
          )}
          {activeSection === 'programacao' && (
            <SchedulePage programs={programs} currentProgram={currentProgram} />
          )}
          {activeSection === 'pedir-musica' && <SongRequestPage stationConfig={stationConfig} />}
          {(activeSection === 'oracoes' || activeSection === 'testemunhos') && (
            <CommunityWallPage
              initialTab={activeSection === 'testemunhos' ? 'testimony' : 'prayer'}
              posts={communityPosts}
              onPostPrayIncremented={handlePostPrayIncremented}
            />
          )}
          {activeSection === 'noticias' && <NewsPage news={news} />}
          {activeSection === 'anuncie' && (
            <AdvertisersPage stationConfig={stationConfig} sponsors={sponsors} />
          )}
          {(activeSection === 'contato' || activeSection === 'privacidade') && (
            <ContactPrivacyPage stationConfig={stationConfig} initialView={activeSection} />
          )}
          {activeSection === 'admin' && (
            <AdminPanelPage
              stationConfig={stationConfig}
              onRefreshPublicData={loadPublicData}
            />
          )}
        </main>

        <Footer stationConfig={stationConfig} onNavigate={handleNavigate} />
        <WhatsAppFab
          whatsappNumber={stationConfig.whatsappNumber}
          stationName={stationConfig.stationName}
        />
        <PersistentPlayer
          stationConfig={stationConfig}
          currentProgram={currentProgram}
          onOpenLivePage={handleNavigate}
        />
      </div>
    </AudioPlayerProvider>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}
