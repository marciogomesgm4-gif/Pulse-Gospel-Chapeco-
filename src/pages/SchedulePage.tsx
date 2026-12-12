import React, { useEffect, useState } from 'react';
import { Clock, User } from 'lucide-react';
import { MediaFrame } from '../components/MediaFrame';
import { trackStationMetric } from '../services/radioService';
import type { Program, WeekdayKey } from '../types/radio';
import { getCurrentWeekdayKey, getProgramsForDay, WEEKDAYS } from '../utils/radioLogic';

interface SchedulePageProps {
  programs: Program[];
  currentProgram: Program | null;
}

export const SchedulePage: React.FC<SchedulePageProps> = ({ programs, currentProgram }) => {
  const [selectedDay, setSelectedDay] = useState<WeekdayKey>(() => getCurrentWeekdayKey());

  useEffect(() => {
    void trackStationMetric('scheduleViews');
  }, []);

  const dayPrograms = getProgramsForDay(programs, selectedDay);
  const todayKey = getCurrentWeekdayKey();

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-10 pb-24">
      <div className="space-y-2 border-b border-[#8DA4C4]/15 pb-6">
        <p className="text-xs font-medium text-[#27D5F5]">Rádio Pulse Gospel Chapecó</p>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
          Grade de Programação
        </h1>
        <p className="text-base text-[#8DA4C4] max-w-2xl">
          Confira os horários, apresentadores e conteúdos que edificam sua fé ao longo de toda a semana.
        </p>
      </div>

      {/* Interactive Day Selector */}
      <div
        role="tablist"
        aria-label="Dias da semana"
        className="flex flex-wrap items-center gap-2 p-1.5 bg-[#102744]/80 border border-[#8DA4C4]/15 rounded-xl w-fit max-w-full"
      >
        {WEEKDAYS.map((day) => {
          const isSelected = selectedDay === day.key;
          const isToday = todayKey === day.key;
          return (
            <button
              key={day.key}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setSelectedDay(day.key)}
              className={`px-4 py-2.5 rounded-lg text-sm font-semibold whitespace-nowrap transition-colors min-h-[42px] ${
                isSelected
                  ? 'bg-[#27D5F5] text-[#08152B]'
                  : 'text-[#8DA4C4] hover:text-white hover:bg-[#08152B]/60'
              }`}
            >
              {day.short}
              {isToday ? ' · Hoje' : ''}
            </button>
          );
        })}
      </div>

      {dayPrograms.length === 0 ? (
        <div className="bg-[#102744]/50 border border-[#8DA4C4]/15 rounded-xl p-10 text-center space-y-2">
          <p className="font-display text-lg font-bold text-white">
            Nenhum programa cadastrado para este dia
          </p>
          <p className="text-sm text-[#8DA4C4]">
            A transmissão musical gospel permanece ativa 24 horas por dia.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {dayPrograms.map((prog) => {
            const isLiveNow = selectedDay === todayKey && currentProgram?.id === prog.id;
            return (
              <article
                key={prog.id}
                className={`rounded-xl border overflow-hidden flex flex-col sm:flex-row transition-colors ${
                  isLiveNow
                    ? 'bg-[#102744] border-[#27D5F5]/60'
                    : 'bg-[#102744]/55 border-[#8DA4C4]/15'
                }`}
              >
                <MediaFrame
                  src={prog.imageUrl}
                  alt={prog.title}
                  title={prog.title}
                  className="w-full sm:w-44 h-48 sm:h-auto shrink-0"
                />
                <div className="p-5 sm:p-6 flex flex-col justify-between space-y-3 flex-1 min-w-0">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="inline-flex items-center gap-1.5 font-mono-tabular font-semibold text-[#27D5F5]">
                        <Clock className="w-3.5 h-3.5" />
                        {prog.startTime} – {prog.endTime}
                      </span>
                      {isLiveNow && (
                        <>
                          <span aria-hidden="true" className="text-[#8DA4C4]/50">
                            ·
                          </span>
                          <span className="font-semibold text-[#E6BD62]">AO VIVO AGORA</span>
                        </>
                      )}
                    </div>
                    <h2 className="font-display text-xl font-bold text-white">{prog.title}</h2>
                    <p className="text-sm text-[#8DA4C4] leading-relaxed">{prog.description}</p>
                  </div>
                  <div className="pt-3 border-t border-[#8DA4C4]/15 flex items-center justify-between gap-3 text-xs text-[#8DA4C4]">
                    <span className="inline-flex items-center gap-1.5 text-white font-medium truncate">
                      <User className="w-3.5 h-3.5 text-[#E6BD62]" />
                      {prog.host}
                    </span>
                    <span className="shrink-0">
                      {prog.days.map((d) => WEEKDAYS.find((w) => w.key === d)?.short).join(', ')}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
