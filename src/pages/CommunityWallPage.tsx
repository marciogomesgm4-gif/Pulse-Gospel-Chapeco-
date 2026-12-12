import React, { useState } from 'react';
import { CheckCircle2, Heart, HeartHandshake, Sparkles } from 'lucide-react';
import { incrementCommunityPrayCount, submitCommunityPost } from '../services/radioService';
import type { CommunityPost, CommunityPostType } from '../types/radio';
import { validateCommunityPostInput } from '../utils/radioLogic';

interface CommunityWallPageProps {
  initialTab: CommunityPostType;
  posts: CommunityPost[];
  onPostPrayIncremented: (postId: string) => void;
}

export const CommunityWallPage: React.FC<CommunityWallPageProps> = ({
  initialTab,
  posts,
  onPostPrayIncremented,
}) => {
  const [activeTab, setActiveTab] = useState<CommunityPostType>(initialTab);
  const [authorName, setAuthorName] = useState('');
  const [city, setCity] = useState('');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isSpecialPrayer, setIsSpecialPrayer] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [prayedIds, setPrayedIds] = useState<Record<string, boolean>>({});

  React.useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const filteredPosts = posts.filter((p) => p.type === activeTab && p.status === 'approved');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    const validation = validateCommunityPostInput({ authorName, city, title, content });
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }
    setErrors({});
    setSubmitting(true);
    try {
      await submitCommunityPost({
        type: activeTab,
        authorName,
        city,
        title,
        content,
        isSpecialPrayer: activeTab === 'prayer' ? isSpecialPrayer : false,
      });
      setSubmittedNotice(true);
      setAuthorName('');
      setCity('');
      setTitle('');
      setContent('');
      setIsSpecialPrayer(false);
    } catch {
      setSubmitError('Não foi possível enviar sua mensagem agora. Tente novamente.');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePrayClick = async (postId: string) => {
    if (prayedIds[postId]) return;
    setPrayedIds((prev) => ({ ...prev, [postId]: true }));
    onPostPrayIncremented(postId);
    try {
      await incrementCommunityPrayCount(postId);
    } catch {
      // Graceful UI increment even on seed preview items not yet stored in Firestore
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-10 pb-24">
      <div className="space-y-2 border-b border-[#8DA4C4]/15 pb-6">
        <p className="text-xs font-medium text-[#E6BD62]">Interação Espiritual</p>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
          Mural de Orações e Testemunhos
        </h1>
        <p className="text-base text-[#8DA4C4] max-w-2xl">
          Um espaço para compartilhar sua fé. Todas as mensagens passam pela moderação pastoral antes da publicação pública e entram em nossa corrente diária de oração.
        </p>
      </div>

      {/* Mode Selector */}
      <div
        role="tablist"
        aria-label="Seções do mural espiritual"
        className="flex items-center gap-2 p-1.5 bg-[#102744]/80 border border-[#8DA4C4]/15 rounded-xl w-fit"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'prayer'}
          onClick={() => {
            setActiveTab('prayer');
            setSubmittedNotice(false);
          }}
          className={`px-5 py-2.5 rounded-lg text-sm font-semibold whitespace-nowrap transition-colors ${
            activeTab === 'prayer'
              ? 'bg-[#27D5F5] text-[#08152B]'
              : 'text-[#8DA4C4] hover:text-white'
          }`}
        >
          Pedidos de Oração
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'testimony'}
          onClick={() => {
            setActiveTab('testimony');
            setSubmittedNotice(false);
          }}
          className={`px-5 py-2.5 rounded-lg text-sm font-semibold whitespace-nowrap transition-colors ${
            activeTab === 'testimony'
              ? 'bg-[#E6BD62] text-[#08152B]'
              : 'text-[#8DA4C4] hover:text-white'
          }`}
        >
          Testemunhos e Mensagens de Fé
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Community Feed */}
        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-display text-xl font-bold text-white">
            {activeTab === 'prayer' ? 'Corrente de Oração' : 'Testemunhos Publicados'}
          </h2>

          {filteredPosts.length === 0 ? (
            <div className="bg-[#102744]/50 border border-[#8DA4C4]/15 rounded-xl p-8 text-sm text-[#8DA4C4]">
              Ainda não há publicações aprovadas nesta aba. Seja o primeiro a compartilhar sua fé!
            </div>
          ) : (
            <div className="space-y-4">
              {filteredPosts.map((post) => {
                const alreadyPrayed = Boolean(prayedIds[post.id]);
                return (
                  <article
                    key={post.id}
                    className="bg-[#102744]/60 border border-[#8DA4C4]/15 rounded-xl p-6 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#8DA4C4]">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-white">{post.authorName}</span>
                        <span aria-hidden="true">·</span>
                        <span>{post.city}</span>
                      </div>
                      {post.isSpecialPrayer && (
                        <span className="text-[#E6BD62] font-semibold">Oração especial</span>
                      )}
                    </div>

                    <h3 className="font-display text-lg font-bold text-white">{post.title}</h3>
                    <p className="text-sm text-[#8DA4C4] leading-relaxed">{post.content}</p>

                    <div className="pt-2 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => void handlePrayClick(post.id)}
                        disabled={alreadyPrayed}
                        className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                          alreadyPrayed
                            ? 'bg-[#27D5F5]/15 text-[#27D5F5] border border-[#27D5F5]/40'
                            : 'bg-[#08152B] text-[#8DA4C4] border border-[#8DA4C4]/20 hover:text-white hover:border-[#27D5F5]/50'
                        }`}
                      >
                        <Heart className={`w-3.5 h-3.5 ${alreadyPrayed ? 'fill-current' : ''}`} />
                        <span>
                          {activeTab === 'prayer'
                            ? alreadyPrayed
                              ? 'Orando por você'
                              : 'Estou orando'
                            : alreadyPrayed
                              ? 'Amém enviado'
                              : 'Glória a Deus'}
                        </span>
                        <span className="font-mono-tabular text-white/90 ml-1">
                          ({post.prayCount})
                        </span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Submission Form */}
        <aside className="lg:col-span-5 bg-[#102744]/75 border border-[#8DA4C4]/20 rounded-2xl p-6 sm:p-7 space-y-5">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold text-white flex items-center gap-2">
              {activeTab === 'prayer' ? (
                <HeartHandshake className="w-5 h-5 text-[#27D5F5]" />
              ) : (
                <Sparkles className="w-5 h-5 text-[#E6BD62]" />
              )}
              <span>
                {activeTab === 'prayer' ? 'Enviar Pedido de Oração' : 'Compartilhar Testemunho'}
              </span>
            </h2>
            <p className="text-xs text-[#8DA4C4]">
              Sua mensagem será analisada pela moderação antes de ser exibida no mural público.
            </p>
          </div>

          {submittedNotice ? (
            <div className="bg-[#08152B] border border-[#27D5F5]/40 rounded-xl p-5 space-y-3">
              <div className="inline-flex items-center gap-2 text-[#27D5F5] font-semibold text-sm">
                <CheckCircle2 className="w-5 h-5" />
                <span>Enviado para moderação!</span>
              </div>
              <p className="text-xs text-[#8DA4C4] leading-relaxed">
                Nossa equipe recebeu sua mensagem. Assim que aprovada pela moderação, ela ficará visível para toda a comunidade.
              </p>
              <button
                type="button"
                onClick={() => setSubmittedNotice(false)}
                className="text-xs font-semibold text-[#E6BD62] hover:underline"
              >
                Enviar outra mensagem
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="comm-name" className="block text-xs font-medium text-[#8DA4C4]">
                  Seu nome *
                </label>
                <input
                  id="comm-name"
                  type="text"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="Ex: Ana Paula"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#08152B] border border-[#8DA4C4]/25 text-sm text-white focus:border-[#27D5F5] focus:outline-none"
                />
                {errors.authorName && <p className="text-xs text-rose-400">{errors.authorName}</p>}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="comm-city" className="block text-xs font-medium text-[#8DA4C4]">
                  Cidade *
                </label>
                <input
                  id="comm-city"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Ex: Chapecó - SC"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#08152B] border border-[#8DA4C4]/25 text-sm text-white focus:border-[#27D5F5] focus:outline-none"
                />
                {errors.city && <p className="text-xs text-rose-400">{errors.city}</p>}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="comm-title" className="block text-xs font-medium text-[#8DA4C4]">
                  {activeTab === 'prayer' ? 'Motivo da oração *' : 'Título do testemunho *'}
                </label>
                <input
                  id="comm-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={
                    activeTab === 'prayer'
                      ? 'Ex: Oração pela saúde da família'
                      : 'Ex: Porta de emprego aberta'
                  }
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#08152B] border border-[#8DA4C4]/25 text-sm text-white focus:border-[#27D5F5] focus:outline-none"
                />
                {errors.title && <p className="text-xs text-rose-400">{errors.title}</p>}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="comm-content" className="block text-xs font-medium text-[#8DA4C4]">
                  Sua mensagem *
                </label>
                <textarea
                  id="comm-content"
                  rows={4}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Escreva com liberdade como podemos orar por você ou o que Deus tem feito..."
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#08152B] border border-[#8DA4C4]/25 text-sm text-white focus:border-[#27D5F5] focus:outline-none"
                />
                {errors.content && <p className="text-xs text-rose-400">{errors.content}</p>}
              </div>

              {activeTab === 'prayer' && (
                <label className="flex items-center gap-2.5 text-xs text-[#8DA4C4] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isSpecialPrayer}
                    onChange={(e) => setIsSpecialPrayer(e.target.checked)}
                    className="rounded border-[#8DA4C4]/40 bg-[#08152B] accent-[#E6BD62]"
                  />
                  <span>Solicitar oração especial na Hora do Clamor ao vivo</span>
                </label>
              )}

              {submitError && <p className="text-xs text-rose-400">{submitError}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-lg bg-[#27D5F5] text-[#08152B] font-display font-bold text-sm hover:bg-[#5ce0f8] disabled:opacity-60 transition-colors"
              >
                {submitting
                  ? 'Enviando...'
                  : activeTab === 'prayer'
                    ? 'Enviar pedido de oração'
                    : 'Enviar testemunho'}
              </button>
            </form>
          )}
        </aside>
      </div>
    </div>
  );
};
