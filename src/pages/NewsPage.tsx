import React, { useState } from 'react';
import { Calendar, ChevronLeft } from 'lucide-react';
import { MediaFrame } from '../components/MediaFrame';
import type { NewsCategory, NewsItem } from '../types/radio';

interface NewsPageProps {
  news: NewsItem[];
}

const CATEGORIES: ('Todas' | NewsCategory)[] = ['Todas', 'Evento', 'Programação', 'Comunidade', 'Aviso'];

export const NewsPage: React.FC<NewsPageProps> = ({ news }) => {
  const [filter, setFilter] = useState<'Todas' | NewsCategory>('Todas');
  const [selectedArticle, setSelectedArticle] = useState<NewsItem | null>(null);

  const visibleNews =
    filter === 'Todas' ? news : news.filter((item) => item.category === filter);

  if (selectedArticle) {
    return (
      <div className="max-w-[900px] mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8 pb-24">
        <button
          type="button"
          onClick={() => setSelectedArticle(null)}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#27D5F5] hover:text-white transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Voltar para notícias</span>
        </button>

        <article className="bg-[#102744]/60 border border-[#8DA4C4]/20 rounded-2xl overflow-hidden">
          <MediaFrame
            src={selectedArticle.imageUrl}
            alt={selectedArticle.title}
            title={selectedArticle.title}
            className="h-64 sm:h-80 w-full"
          />
          <div className="p-6 sm:p-10 space-y-5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#8DA4C4]">
              <span className="text-[#E6BD62] font-semibold">{selectedArticle.category}</span>
              {selectedArticle.eventDate && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1.5 font-mono-tabular">
                    <Calendar className="w-3.5 h-3.5" />
                    {selectedArticle.eventDate}
                  </span>
                </>
              )}
            </div>
            <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-white leading-tight">
              {selectedArticle.title}
            </h1>
            <p className="text-base sm:text-lg text-[#E6BD62]/90 font-medium leading-relaxed">
              {selectedArticle.summary}
            </p>
            <div className="pt-4 border-t border-[#8DA4C4]/15 text-base text-[#8DA4C4] leading-relaxed whitespace-pre-line">
              {selectedArticle.content}
            </div>
          </div>
        </article>
      </div>
    );
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-10 pb-24">
      <div className="space-y-2 border-b border-[#8DA4C4]/15 pb-6">
        <p className="text-xs font-medium text-[#27D5F5]">Agenda Cristã e Avisos</p>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
          Notícias e Eventos
        </h1>
        <p className="text-base text-[#8DA4C4] max-w-2xl">
          Acompanhe programações especiais, campanhas solidárias e eventos das igrejas em Chapecó e região.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2 p-1.5 bg-[#102744]/80 border border-[#8DA4C4]/15 rounded-xl w-fit">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilter(cat)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap transition-colors ${
              filter === cat
                ? 'bg-[#27D5F5] text-[#08152B]'
                : 'text-[#8DA4C4] hover:text-white hover:bg-[#08152B]/60'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {visibleNews.length === 0 ? (
        <div className="bg-[#102744]/50 border border-[#8DA4C4]/15 rounded-xl p-10 text-center text-[#8DA4C4]">
          Nenhuma publicação encontrada nesta categoria.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleNews.map((item) => (
            <article
              key={item.id}
              className="bg-[#102744]/55 border border-[#8DA4C4]/15 rounded-xl overflow-hidden flex flex-col justify-between"
            >
              <div>
                <MediaFrame
                  src={item.imageUrl}
                  alt={item.title}
                  title={item.title}
                  className="h-48 w-full"
                />
                <div className="p-6 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs text-[#8DA4C4]">
                    <span className="text-[#E6BD62] font-semibold">{item.category}</span>
                    {item.eventDate && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">{item.eventDate}</span>
                      </>
                    )}
                  </div>
                  <h2 className="font-display text-xl font-bold text-white leading-snug">
                    {item.title}
                  </h2>
                  <p className="text-sm text-[#8DA4C4] leading-relaxed">{item.summary}</p>
                </div>
              </div>
              <div className="px-6 pb-6">
                <button
                  type="button"
                  onClick={() => setSelectedArticle(item)}
                  className="text-sm font-semibold text-[#27D5F5] hover:text-white transition-colors"
                >
                  Ler matéria completa
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
