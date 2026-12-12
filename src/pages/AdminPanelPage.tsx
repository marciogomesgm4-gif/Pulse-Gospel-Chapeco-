import React, { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  BarChart3,
  Check,
  Database,
  HeartHandshake,
  LogIn,
  LogOut,
  Mail,
  Megaphone,
  Music,
  Newspaper,
  Plus,
  Radio,
  Settings,
  ShieldAlert,
  Trash2,
  X,
} from 'lucide-react';
import { auth, BOOTSTRAPPED_ADMIN_EMAIL, googleProvider } from '../firebase';
import {
  deleteCommunityPost,
  deleteNewsItem,
  deleteProgram,
  deleteSongRequest,
  deleteSponsor,
  fetchAllCommunityPostsAdmin,
  fetchAllNewsAdmin,
  fetchAllProgramsAdmin,
  fetchAllSponsorsAdmin,
  fetchContactMessagesAdmin,
  fetchMetricsAdmin,
  fetchSongRequestsAdmin,
  markContactMessageRead,
  moderateCommunityPost,
  saveNewsItem,
  saveProgram,
  saveSponsor,
  saveStationConfig,
  seedInitialDatabaseAdmin,
  updateSongRequestStatus,
} from '../services/radioService';
import type {
  CommunityPost,
  ContactMessage,
  NewsCategory,
  NewsItem,
  Program,
  SongRequest,
  Sponsor,
  StationConfig,
  StationMetrics,
  WeekdayKey,
} from '../types/radio';
import { isValidStreamUrl, validateProgramInput, WEEKDAYS } from '../utils/radioLogic';

type AdminTab =
  | 'overview'
  | 'settings'
  | 'programs'
  | 'requests'
  | 'moderation'
  | 'news'
  | 'sponsors'
  | 'messages';

interface AdminPanelPageProps {
  stationConfig: StationConfig;
  onRefreshPublicData: () => Promise<void>;
}

export const AdminPanelPage: React.FC<AdminPanelPageProps> = ({
  stationConfig,
  onRefreshPublicData,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null);
  const [loadingData, setLoadingData] = useState(false);

  // Admin data states
  const [metrics, setMetrics] = useState<StationMetrics>({
    totalPlays: 0,
    whatsappClicks: 0,
    scheduleViews: 0,
  });
  const [programs, setPrograms] = useState<Program[]>([]);
  const [songRequests, setSongRequests] = useState<SongRequest[]>([]);
  const [communityPosts, setCommunityPosts] = useState<CommunityPost[]>([]);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [sponsors, setSponsors] = useState<Sponsor[]>([]);
  const [contactMessages, setContactMessages] = useState<ContactMessage[]>([]);

  // Settings form state
  const [cfgForm, setCfgForm] = useState<StationConfig>(stationConfig);

  // Program form state
  const [progTitle, setProgTitle] = useState('');
  const [progHost, setProgHost] = useState('');
  const [progStart, setProgStart] = useState('08:00');
  const [progEnd, setProgEnd] = useState('10:00');
  const [progDesc, setProgDesc] = useState('');
  const [progDays, setProgDays] = useState<WeekdayKey[]>(['seg', 'ter', 'qua', 'qui', 'sex']);
  const [editingProgId, setEditingProgId] = useState<string | undefined>(undefined);

  // News form state
  const [newsTitle, setNewsTitle] = useState('');
  const [newsSummary, setNewsSummary] = useState('');
  const [newsContent, setNewsContent] = useState('');
  const [newsCategory, setNewsCategory] = useState<NewsCategory>('Evento');
  const [newsEventDate, setNewsEventDate] = useState('');

  // Sponsor form state
  const [sponName, setSponName] = useState('');
  const [sponDesc, setSponDesc] = useState('');
  const [sponWhatsapp, setSponWhatsapp] = useState('');
  const [sponUrl, setSponUrl] = useState('');
  const [sponTier, setSponTier] = useState<'master' | 'apoio'>('master');

  useEffect(() => {
    setCfgForm(stationConfig);
  }, [stationConfig]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const isVerifiedAdmin = Boolean(
    user && user.email === BOOTSTRAPPED_ADMIN_EMAIL && user.emailVerified,
  );

  const loadAdminData = useCallback(async () => {
    if (!isVerifiedAdmin) return;
    setLoadingData(true);
    try {
      const [m, p, r, c, n, s, msg] = await Promise.all([
        fetchMetricsAdmin(),
        fetchAllProgramsAdmin(),
        fetchSongRequestsAdmin(),
        fetchAllCommunityPostsAdmin(),
        fetchAllNewsAdmin(),
        fetchAllSponsorsAdmin(),
        fetchContactMessagesAdmin(),
      ]);
      setMetrics(m);
      setPrograms(p);
      setSongRequests(r);
      setCommunityPosts(c);
      setNews(n);
      setSponsors(s);
      setContactMessages(msg);
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Erro ao carregar dados administrativos.',
      );
    } finally {
      setLoadingData(false);
    }
  }, [isVerifiedAdmin]);

  useEffect(() => {
    if (isVerifiedAdmin) {
      void loadAdminData();
    }
  }, [isVerifiedAdmin, loadAdminData]);

  const showToast = (msg: string) => {
    setStatusFeedback(msg);
    window.setTimeout(() => setStatusFeedback(null), 4000);
  };

  const handleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Falha na autenticação com Google.');
    }
  };

  const handleSeedDatabase = async () => {
    setAuthError(null);
    try {
      await seedInitialDatabaseAdmin();
      await loadAdminData();
      await onRefreshPublicData();
      showToast('Dados iniciais da Rádio Pulse Gospel publicados no banco.');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Erro ao sincronizar dados padrão.');
    }
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidStreamUrl(cfgForm.streamUrl)) {
      setAuthError('URL de streaming inválida. Use https:// ou deixe em branco para modo estúdio.');
      return;
    }
    setAuthError(null);
    try {
      await saveStationConfig(cfgForm);
      await onRefreshPublicData();
      showToast('Configurações e link de transmissão atualizados.');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Erro ao salvar configurações.');
    }
  };

  const handleSaveProgram = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = validateProgramInput({
      title: progTitle,
      host: progHost,
      description: progDesc,
      startTime: progStart,
      endTime: progEnd,
      days: progDays,
    });
    if (!val.valid) {
      setAuthError(Object.values(val.errors)[0]);
      return;
    }
    setAuthError(null);
    try {
      await saveProgram(
        {
          title: progTitle,
          host: progHost,
          description: progDesc,
          startTime: progStart,
          endTime: progEnd,
          days: progDays,
          isActive: true,
        },
        editingProgId,
      );
      setProgTitle('');
      setProgHost('');
      setProgDesc('');
      setEditingProgId(undefined);
      await loadAdminData();
      await onRefreshPublicData();
      showToast('Programa salvo na grade.');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Erro ao salvar programa.');
    }
  };

  const handleSaveNews = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newsTitle.trim().length < 3 || newsSummary.trim().length < 10 || newsContent.trim().length < 10) {
      setAuthError('Preencha título, resumo e conteúdo da notícia corretamente.');
      return;
    }
    setAuthError(null);
    try {
      await saveNewsItem({
        title: newsTitle,
        summary: newsSummary,
        content: newsContent,
        category: newsCategory,
        eventDate: newsEventDate,
        published: true,
      });
      setNewsTitle('');
      setNewsSummary('');
      setNewsContent('');
      setNewsEventDate('');
      await loadAdminData();
      await onRefreshPublicData();
      showToast('Notícia publicada com sucesso.');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Erro ao publicar notícia.');
    }
  };

  const handleSaveSponsor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sponName.trim().length < 2 || sponDesc.trim().length < 5) {
      setAuthError('Informe o nome e a descrição do patrocinador.');
      return;
    }
    setAuthError(null);
    try {
      await saveSponsor({
        companyName: sponName,
        description: sponDesc,
        whatsapp: sponWhatsapp,
        ctaUrl: sponUrl,
        tier: sponTier,
        active: true,
      });
      setSponName('');
      setSponDesc('');
      setSponWhatsapp('');
      setSponUrl('');
      await loadAdminData();
      await onRefreshPublicData();
      showToast('Anunciante cadastrado.');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Erro ao cadastrar anunciante.');
    }
  };

  if (!authReady) {
    return (
      <div className="max-w-[1000px] mx-auto px-4 py-16 text-center text-sm text-[#8DA4C4]">
        Verificando autenticação...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-[560px] mx-auto px-4 py-16 pb-28">
        <div className="bg-[#102744] border border-[#8DA4C4]/20 rounded-2xl p-8 space-y-5 text-center">
          <div className="w-12 h-12 rounded-xl bg-[#27D5F5]/10 border border-[#27D5F5]/30 flex items-center justify-center mx-auto">
            <Radio className="w-6 h-6 text-[#27D5F5]" />
          </div>
          <div className="space-y-2">
            <h1 className="font-display text-2xl font-bold text-white">
              Painel Administrativo
            </h1>
            <p className="text-sm text-[#8DA4C4] leading-relaxed">
              Área restrita da direção da Rádio Pulse Gospel Chapecó. Faça login com a conta Google autorizada para gerenciar programação, streaming, pedidos musicais e moderação.
            </p>
          </div>
          {authError && <p className="text-xs text-rose-400">{authError}</p>}
          <button
            type="button"
            onClick={() => void handleSignIn()}
            className="inline-flex items-center justify-center gap-2.5 w-full px-6 py-3.5 rounded-xl bg-[#27D5F5] text-[#08152B] font-display font-bold text-sm hover:bg-[#5ce0f8] transition-colors"
          >
            <LogIn className="w-4 h-4" />
            <span>Entrar com Google</span>
          </button>
        </div>
      </div>
    );
  }

  if (!isVerifiedAdmin) {
    return (
      <div className="max-w-[560px] mx-auto px-4 py-16 pb-28">
        <div className="bg-[#102744] border border-rose-500/30 rounded-2xl p-8 space-y-4 text-center">
          <ShieldAlert className="w-8 h-8 text-rose-400 mx-auto" />
          <h1 className="font-display text-xl font-bold text-white">Acesso não autorizado</h1>
          <p className="text-sm text-[#8DA4C4]">
            A conta <span className="text-white">{user.email}</span> não possui permissão de administrador da emissora.
          </p>
          <button
            type="button"
            onClick={() => void signOut(auth)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#08152B] border border-[#8DA4C4]/25 text-sm text-white hover:border-[#27D5F5]"
          >
            <LogOut className="w-4 h-4" />
            <span>Sair da conta</span>
          </button>
        </div>
      </div>
    );
  }

  const pendingModeration = communityPosts.filter((p) => p.status === 'pending').length;
  const pendingSongs = songRequests.filter((r) => r.status === 'pending').length;
  const unreadMessages = contactMessages.filter((m) => m.status === 'unread').length;

  const TABS: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Resumo', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'settings', label: 'Transmissão & Info', icon: <Settings className="w-4 h-4" /> },
    { id: 'programs', label: 'Programação', icon: <Radio className="w-4 h-4" /> },
    { id: 'requests', label: `Pedidos (${pendingSongs})`, icon: <Music className="w-4 h-4" /> },
    {
      id: 'moderation',
      label: `Moderação (${pendingModeration})`,
      icon: <HeartHandshake className="w-4 h-4" />,
    },
    { id: 'news', label: 'Notícias', icon: <Newspaper className="w-4 h-4" /> },
    { id: 'sponsors', label: 'Anunciantes', icon: <Megaphone className="w-4 h-4" /> },
    { id: 'messages', label: `Mensagens (${unreadMessages})`, icon: <Mail className="w-4 h-4" /> },
  ];

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 space-y-8 pb-28">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#8DA4C4]/15 pb-6">
        <div className="space-y-1">
          <p className="text-xs font-medium text-[#E6BD62]">Administração da Emissora</p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
            Painel Rádio Pulse Gospel
          </h1>
          <p className="text-xs text-[#8DA4C4]">Conectado como {user.email}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => void handleSeedDatabase()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#102744] border border-[#E6BD62]/40 text-xs font-semibold text-[#E6BD62] hover:bg-[#143052] transition-colors"
          >
            <Database className="w-4 h-4" />
            <span>Sincronizar dados padrão</span>
          </button>
          <button
            type="button"
            onClick={() => void signOut(auth)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#102744] border border-[#8DA4C4]/25 text-xs font-semibold text-white hover:border-rose-400 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sair</span>
          </button>
        </div>
      </div>

      {statusFeedback && (
        <div className="p-4 rounded-xl bg-[#27D5F5]/15 border border-[#27D5F5]/40 text-sm text-white">
          {statusFeedback}
        </div>
      )}
      {authError && (
        <div className="p-4 rounded-xl bg-rose-950/60 border border-rose-500/40 text-sm text-rose-200">
          {authError}
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
              activeTab === t.id
                ? 'bg-[#27D5F5] text-[#08152B]'
                : 'bg-[#102744]/70 text-[#8DA4C4] border border-[#8DA4C4]/15 hover:text-white'
            }`}
          >
            {t.icon}
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {loadingData && <p className="text-xs text-[#8DA4C4]">Atualizando painel...</p>}

      {/* Overview KPIs */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { label: 'Reproduções registradas', value: metrics.totalPlays },
            { label: 'Cliques no WhatsApp', value: metrics.whatsappClicks },
            { label: 'Visitas à Programação', value: metrics.scheduleViews },
            { label: 'Pedidos Musicais Pendentes', value: pendingSongs },
          ].map((kpi) => (
            <div
              key={kpi.label}
              className="bg-[#102744]/70 border border-[#8DA4C4]/15 rounded-xl p-6 space-y-2"
            >
              <p className="text-xs text-[#8DA4C4]">{kpi.label}</p>
              <p className="font-mono-tabular text-3xl font-bold text-white">{kpi.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Settings & Stream URL */}
      {activeTab === 'settings' && (
        <form
          onSubmit={(e) => void handleSaveConfig(e)}
          className="bg-[#102744]/60 border border-[#8DA4C4]/20 rounded-2xl p-6 sm:p-8 space-y-5"
        >
          <h2 className="font-display text-xl font-bold text-white">
            Streaming Ao Vivo e Informações Institucionais
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs text-[#8DA4C4]">URL do Streaming / Rádio (HTTPS)</label>
              <input
                type="url"
                value={cfgForm.streamUrl}
                onChange={(e) => setCfgForm({ ...cfgForm, streamUrl: e.target.value })}
                placeholder="https://ouvir.suaradio.workers.dev/radio-pulse-gospel-chapeco"
                className="w-full px-4 py-2.5 rounded-lg bg-[#08152B] border border-[#8DA4C4]/25 text-sm text-white"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs text-[#8DA4C4]">Faixa / Programa exibido por padrão</label>
              <input
                type="text"
                value={cfgForm.currentTrack}
                onChange={(e) => setCfgForm({ ...cfgForm, currentTrack: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg bg-[#08152B] border border-[#8DA4C4]/25 text-sm text-white"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs text-[#8DA4C4]">WhatsApp oficial (com DDI/DDD)</label>
              <input
                type="text"
                value={cfgForm.whatsappNumber}
                onChange={(e) => setCfgForm({ ...cfgForm, whatsappNumber: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg bg-[#08152B] border border-[#8DA4C4]/25 text-sm text-white"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs text-[#8DA4C4]">E-mail institucional</label>
              <input
                type="email"
                value={cfgForm.contactEmail}
                onChange={(e) => setCfgForm({ ...cfgForm, contactEmail: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg bg-[#08152B] border border-[#8DA4C4]/25 text-sm text-white"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs text-[#8DA4C4]">Instagram URL</label>
              <input
                type="url"
                value={cfgForm.instagramUrl}
                onChange={(e) => setCfgForm({ ...cfgForm, instagramUrl: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg bg-[#08152B] border border-[#8DA4C4]/25 text-sm text-white"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs text-[#8DA4C4]">YouTube URL</label>
              <input
                type="url"
                value={cfgForm.youtubeUrl}
                onChange={(e) => setCfgForm({ ...cfgForm, youtubeUrl: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg bg-[#08152B] border border-[#8DA4C4]/25 text-sm text-white"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs text-[#8DA4C4]">Slogan oficial</label>
            <input
              type="text"
              value={cfgForm.slogan}
              onChange={(e) => setCfgForm({ ...cfgForm, slogan: e.target.value })}
              className="w-full px-4 py-2.5 rounded-lg bg-[#08152B] border border-[#8DA4C4]/25 text-sm text-white"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs text-[#8DA4C4]">Apresentação institucional</label>
            <textarea
              rows={3}
              value={cfgForm.aboutText}
              onChange={(e) => setCfgForm({ ...cfgForm, aboutText: e.target.value })}
              className="w-full px-4 py-2.5 rounded-lg bg-[#08152B] border border-[#8DA4C4]/25 text-sm text-white"
            />
          </div>

          <button
            type="submit"
            className="px-6 py-3 rounded-lg bg-[#27D5F5] text-[#08152B] font-semibold text-sm hover:bg-[#5ce0f8]"
          >
            Salvar configurações
          </button>
        </form>
      )}

      {/* Programs CRUD */}
      {activeTab === 'programs' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={(e) => void handleSaveProgram(e)}
            className="lg:col-span-5 bg-[#102744]/60 border border-[#8DA4C4]/20 rounded-2xl p-6 space-y-4"
          >
            <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#27D5F5]" />
              <span>{editingProgId ? 'Editar programa' : 'Cadastrar programa'}</span>
            </h2>
            <input
              type="text"
              placeholder="Nome do programa *"
              value={progTitle}
              onChange={(e) => setProgTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#08152B] border border-[#8DA4C4]/25 text-sm text-white"
            />
            <input
              type="text"
              placeholder="Apresentador *"
              value={progHost}
              onChange={(e) => setProgHost(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#08152B] border border-[#8DA4C4]/25 text-sm text-white"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="time"
                value={progStart}
                onChange={(e) => setProgStart(e.target.value)}
                className="px-3.5 py-2.5 rounded-lg bg-[#08152B] border border-[#8DA4C4]/25 text-sm text-white"
              />
              <input
                type="time"
                value={progEnd}
                onChange={(e) => setProgEnd(e.target.value)}
                className="px-3.5 py-2.5 rounded-lg bg-[#08152B] border border-[#8DA4C4]/25 text-sm text-white"
              />
            </div>
            <textarea
              rows={3}
              placeholder="Descrição do programa *"
              value={progDesc}
              onChange={(e) => setProgDesc(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#08152B] border border-[#8DA4C4]/25 text-sm text-white"
            />
            <div className="flex flex-wrap gap-2">
              {WEEKDAYS.map((d) => {
                const selected = progDays.includes(d.key);
                return (
                  <button
                    key={d.key}
                    type="button"
                    onClick={() =>
                      setProgDays((prev) =>
                        prev.includes(d.key) ? prev.filter((x) => x !== d.key) : [...prev, d.key],
                      )
                    }
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold ${
                      selected
                        ? 'bg-[#27D5F5] text-[#08152B]'
                        : 'bg-[#08152B] text-[#8DA4C4] border border-[#8DA4C4]/20'
                    }`}
                  >
                    {d.short}
                  </button>
                );
              })}
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-[#27D5F5] text-[#08152B] font-semibold text-sm"
            >
              Salvar programa
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {programs.map((p) => (
              <div
                key={p.id}
                className="bg-[#102744]/55 border border-[#8DA4C4]/15 rounded-xl p-4 flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <p className="font-mono-tabular text-xs text-[#27D5F5]">
                    {p.startTime}–{p.endTime} · {p.days.join(', ')}
                  </p>
                  <p className="font-display font-bold text-white truncate">{p.title}</p>
                  <p className="text-xs text-[#8DA4C4]">{p.host}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingProgId(p.id);
                      setProgTitle(p.title);
                      setProgHost(p.host);
                      setProgStart(p.startTime);
                      setProgEnd(p.endTime);
                      setProgDesc(p.description);
                      setProgDays(p.days);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#08152B] text-xs text-white border border-[#8DA4C4]/20"
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    aria-label={`Excluir ${p.title}`}
                    onClick={() =>
                      void deleteProgram(p.id).then(async () => {
                        await loadAdminData();
                        await onRefreshPublicData();
                      })
                    }
                    className="p-2 rounded-lg bg-[#08152B] text-rose-400 border border-[#8DA4C4]/20 hover:border-rose-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Song Requests Inbox */}
      {activeTab === 'requests' && (
        <div className="space-y-3">
          {songRequests.length === 0 ? (
            <p className="text-sm text-[#8DA4C4]">Nenhum pedido musical recebido ainda.</p>
          ) : (
            songRequests.map((req) => (
              <div
                key={req.id}
                className="bg-[#102744]/60 border border-[#8DA4C4]/15 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <p className="text-xs text-[#E6BD62]">
                    {req.listenerName} · {req.city} · Status: {req.status}
                  </p>
                  <p className="font-display text-lg font-bold text-white">
                    {req.songTitle} — {req.artist}
                  </p>
                  {req.message && <p className="text-sm text-[#8DA4C4]">{req.message}</p>}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      void updateSongRequestStatus(req.id, 'played').then(() => loadAdminData())
                    }
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-[#27D5F5] text-[#08152B] text-xs font-semibold"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Atendido</span>
                  </button>
                  <button
                    type="button"
                    aria-label={`Excluir pedido ${req.songTitle}`}
                    onClick={() => void deleteSongRequest(req.id).then(() => loadAdminData())}
                    className="p-2 rounded-lg bg-[#08152B] text-rose-400 border border-[#8DA4C4]/20"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Prayer & Testimony Moderation */}
      {activeTab === 'moderation' && (
        <div className="space-y-3">
          {communityPosts.length === 0 ? (
            <p className="text-sm text-[#8DA4C4]">Nenhum pedido de oração ou testemunho para moderar.</p>
          ) : (
            communityPosts.map((post) => (
              <div
                key={post.id}
                className="bg-[#102744]/60 border border-[#8DA4C4]/15 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1 max-w-2xl">
                  <p className="text-xs text-[#27D5F5]">
                    {post.type === 'prayer' ? 'Oração' : 'Testemunho'} · {post.authorName} ({post.city}) · Status: {post.status}
                  </p>
                  <p className="font-display text-base font-bold text-white">{post.title}</p>
                  <p className="text-sm text-[#8DA4C4]">{post.content}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      void moderateCommunityPost(post.id, 'approved').then(async () => {
                        await loadAdminData();
                        await onRefreshPublicData();
                      })
                    }
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-[#16A34A] text-white text-xs font-semibold"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Aprovar</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void moderateCommunityPost(post.id, 'rejected').then(async () => {
                        await loadAdminData();
                        await onRefreshPublicData();
                      })
                    }
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-[#08152B] text-[#8DA4C4] border border-[#8DA4C4]/25 text-xs font-semibold"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Reprovar</span>
                  </button>
                  <button
                    type="button"
                    aria-label={`Excluir post ${post.title}`}
                    onClick={() =>
                      void deleteCommunityPost(post.id).then(async () => {
                        await loadAdminData();
                        await onRefreshPublicData();
                      })
                    }
                    className="p-2 rounded-lg bg-[#08152B] text-rose-400 border border-[#8DA4C4]/20"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* News CRUD */}
      {activeTab === 'news' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={(e) => void handleSaveNews(e)}
            className="lg:col-span-5 bg-[#102744]/60 border border-[#8DA4C4]/20 rounded-2xl p-6 space-y-4"
          >
            <h2 className="font-display text-lg font-bold text-white">Publicar Notícia ou Aviso</h2>
            <input
              type="text"
              placeholder="Título *"
              value={newsTitle}
              onChange={(e) => setNewsTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#08152B] border border-[#8DA4C4]/25 text-sm text-white"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={newsCategory}
                onChange={(e) => setNewsCategory(e.target.value as NewsCategory)}
                className="px-3.5 py-2.5 rounded-lg bg-[#08152B] border border-[#8DA4C4]/25 text-sm text-white"
              >
                <option value="Evento">Evento</option>
                <option value="Aviso">Aviso</option>
                <option value="Comunidade">Comunidade</option>
                <option value="Programação">Programação</option>
              </select>
              <input
                type="text"
                placeholder="Data/Hora (ex: 20 Dez)"
                value={newsEventDate}
                onChange={(e) => setNewsEventDate(e.target.value)}
                className="px-3.5 py-2.5 rounded-lg bg-[#08152B] border border-[#8DA4C4]/25 text-sm text-white"
              />
            </div>
            <input
              type="text"
              placeholder="Resumo curto *"
              value={newsSummary}
              onChange={(e) => setNewsSummary(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#08152B] border border-[#8DA4C4]/25 text-sm text-white"
            />
            <textarea
              rows={4}
              placeholder="Texto completo *"
              value={newsContent}
              onChange={(e) => setNewsContent(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#08152B] border border-[#8DA4C4]/25 text-sm text-white"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-[#27D5F5] text-[#08152B] font-semibold text-sm"
            >
              Publicar
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {news.map((item) => (
              <div
                key={item.id}
                className="bg-[#102744]/55 border border-[#8DA4C4]/15 rounded-xl p-4 flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <p className="text-xs text-[#E6BD62]">
                    {item.category} {item.eventDate ? `· ${item.eventDate}` : ''}
                  </p>
                  <p className="font-display font-bold text-white truncate">{item.title}</p>
                </div>
                <button
                  type="button"
                  aria-label={`Excluir ${item.title}`}
                  onClick={() =>
                    void deleteNewsItem(item.id).then(async () => {
                      await loadAdminData();
                      await onRefreshPublicData();
                    })
                  }
                  className="p-2 rounded-lg bg-[#08152B] text-rose-400 border border-[#8DA4C4]/20"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sponsors CRUD */}
      {activeTab === 'sponsors' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={(e) => void handleSaveSponsor(e)}
            className="lg:col-span-5 bg-[#102744]/60 border border-[#8DA4C4]/20 rounded-2xl p-6 space-y-4"
          >
            <h2 className="font-display text-lg font-bold text-white">Cadastrar Anunciante</h2>
            <input
              type="text"
              placeholder="Nome da empresa *"
              value={sponName}
              onChange={(e) => setSponName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#08152B] border border-[#8DA4C4]/25 text-sm text-white"
            />
            <textarea
              rows={3}
              placeholder="Descrição comercial *"
              value={sponDesc}
              onChange={(e) => setSponDesc(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#08152B] border border-[#8DA4C4]/25 text-sm text-white"
            />
            <input
              type="text"
              placeholder="WhatsApp (opcional)"
              value={sponWhatsapp}
              onChange={(e) => setSponWhatsapp(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#08152B] border border-[#8DA4C4]/25 text-sm text-white"
            />
            <input
              type="url"
              placeholder="Site oficial (opcional)"
              value={sponUrl}
              onChange={(e) => setSponUrl(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#08152B] border border-[#8DA4C4]/25 text-sm text-white"
            />
            <select
              value={sponTier}
              onChange={(e) => setSponTier(e.target.value as 'master' | 'apoio')}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#08152B] border border-[#8DA4C4]/25 text-sm text-white"
            >
              <option value="master">Patrocinador Master</option>
              <option value="apoio">Apoio Cultural</option>
            </select>
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-[#E6BD62] text-[#08152B] font-semibold text-sm"
            >
              Cadastrar patrocinador
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {sponsors.map((sp) => (
              <div
                key={sp.id}
                className="bg-[#102744]/55 border border-[#8DA4C4]/15 rounded-xl p-4 flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <p className="text-xs text-[#E6BD62]">{sp.tier}</p>
                  <p className="font-display font-bold text-white truncate">{sp.companyName}</p>
                  <p className="text-xs text-[#8DA4C4] truncate">{sp.description}</p>
                </div>
                <button
                  type="button"
                  aria-label={`Excluir ${sp.companyName}`}
                  onClick={() =>
                    void deleteSponsor(sp.id).then(async () => {
                      await loadAdminData();
                      await onRefreshPublicData();
                    })
                  }
                  className="p-2 rounded-lg bg-[#08152B] text-rose-400 border border-[#8DA4C4]/20"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Contact Messages Inbox */}
      {activeTab === 'messages' && (
        <div className="space-y-3">
          {contactMessages.length === 0 ? (
            <p className="text-sm text-[#8DA4C4]">Nenhuma mensagem de contato recebida.</p>
          ) : (
            contactMessages.map((m) => (
              <div
                key={m.id}
                className="bg-[#102744]/60 border border-[#8DA4C4]/15 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <p className="text-xs text-[#27D5F5]">
                    {m.subject} · {m.name} ({m.email}) {m.phone ? `· ${m.phone}` : ''}
                  </p>
                  <p className="text-sm text-white">{m.message}</p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    void markContactMessageRead(m.id, m.status === 'unread' ? 'read' : 'unread').then(
                      () => loadAdminData(),
                    )
                  }
                  className="px-3 py-2 rounded-lg bg-[#08152B] border border-[#8DA4C4]/20 text-xs font-semibold text-white shrink-0"
                >
                  {m.status === 'unread' ? 'Marcar como lida' : 'Lida'}
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
