import React, { useState } from 'react';
import { CheckCircle2, ExternalLink, MessageCircle, Radio } from 'lucide-react';
import { submitContactMessage, trackStationMetric } from '../services/radioService';
import type { Sponsor, StationConfig } from '../types/radio';
import { formatWhatsAppUrl, validateContactInput } from '../utils/radioLogic';

interface AdvertisersPageProps {
  stationConfig: StationConfig;
  sponsors: Sponsor[];
}

export const AdvertisersPage: React.FC<AdvertisersPageProps> = ({ stationConfig, sponsors }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const commercialWhatsApp = formatWhatsAppUrl(
    stationConfig.whatsappNumber,
    'Olá! Tenho interesse em anunciar minha empresa ou ministério na Rádio Pulse Gospel Chapecó.',
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateContactInput({ name, email, message });
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }
    setErrors({});
    setSubmitting(true);
    try {
      await submitContactMessage({
        name,
        email,
        phone,
        subject: 'Anunciar na Rádio',
        message,
      });
      setSubmitted(true);
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-14 pb-24">
      <div className="space-y-2 border-b border-[#8DA4C4]/15 pb-6">
        <p className="text-xs font-medium text-[#E6BD62]">Comercial e Patrocínio</p>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
          Anuncie na Rádio Pulse Gospel
        </h1>
        <p className="text-base text-[#8DA4C4] max-w-2xl">
          Conecte sua empresa, igreja ou evento a milhares de famílias em Chapecó, Oeste Catarinense e ouvintes online 24 horas por dia.
        </p>
      </div>

      {/* Active Sponsors Grid */}
      <section className="space-y-6">
        <h2 className="font-display text-2xl font-bold text-white">
          Nossos Anunciantes e Parceiros
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sponsors.map((sponsor) => {
            const whatsappLink = sponsor.whatsapp
              ? formatWhatsAppUrl(
                  sponsor.whatsapp,
                  `Olá ${sponsor.companyName}! Conheci seu trabalho pela Rádio Pulse Gospel Chapecó.`,
                )
              : '';
            const target = whatsappLink || sponsor.ctaUrl;
            return (
              <div
                key={sponsor.id}
                className="bg-[#102744]/65 border border-[#8DA4C4]/20 rounded-xl p-6 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className={`text-xs font-semibold ${
                        sponsor.tier === 'master' ? 'text-[#E6BD62]' : 'text-[#27D5F5]'
                      }`}
                    >
                      {sponsor.tier === 'master' ? 'Patrocinador Master' : 'Apoio Cultural'}
                    </span>
                    <Radio className="w-4 h-4 text-[#8DA4C4]" />
                  </div>
                  <h3 className="font-display text-xl font-bold text-white">
                    {sponsor.companyName}
                  </h3>
                  <p className="text-sm text-[#8DA4C4] leading-relaxed">{sponsor.description}</p>
                </div>

                {target && (
                  <a
                    href={target}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#27D5F5] hover:text-white transition-colors"
                  >
                    <span>{whatsappLink ? 'Contato via WhatsApp' : 'Visitar site'}</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Commercial Lead Capture */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 bg-[#102744]/50 border border-[#8DA4C4]/15 rounded-2xl p-6 sm:p-10">
        <div className="lg:col-span-5 space-y-5">
          <h2 className="font-display text-2xl font-bold text-white">
            Formatos de Patrocínio
          </h2>
          <ul className="space-y-3 text-sm text-[#8DA4C4] leading-relaxed">
            <li>• Vinhetas e chamadas comerciais durante a programação ao vivo.</li>
            <li>• Patrocínio exclusivo de programas matinais, vespertinos ou de adoração.</li>
            <li>• Banner e cartão comercial em destaque na plataforma digital.</li>
            <li>• Divulgação de congressos, conferências e ações de igrejas parceiras.</li>
          </ul>
          <a
            href={commercialWhatsApp}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => void trackStationMetric('whatsappClicks')}
            className="inline-flex items-center gap-2.5 px-5 py-3 rounded-lg bg-[#16A34A] text-white font-semibold text-sm hover:bg-[#15803d] transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Atendimento comercial no WhatsApp</span>
          </a>
        </div>

        <div className="lg:col-span-7">
          {submitted ? (
            <div className="bg-[#08152B] border border-[#27D5F5]/40 rounded-xl p-8 space-y-3">
              <div className="inline-flex items-center gap-2 text-[#27D5F5] font-semibold">
                <CheckCircle2 className="w-5 h-5" />
                <span>Proposta enviada com sucesso</span>
              </div>
              <p className="text-sm text-[#8DA4C4]">
                Nossa equipe comercial em Chapecó recebeu seus dados e entrará em contato em breve.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="text-sm font-semibold text-[#E6BD62] hover:underline"
              >
                Enviar nova solicitação
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="adv-name" className="block text-xs font-medium text-[#8DA4C4]">
                    Nome ou Empresa *
                  </label>
                  <input
                    id="adv-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex: Livraria Graça Chapecó"
                    className="w-full px-4 py-2.5 rounded-lg bg-[#08152B] border border-[#8DA4C4]/25 text-sm text-white focus:border-[#27D5F5] focus:outline-none"
                  />
                  {errors.name && <p className="text-xs text-rose-400">{errors.name}</p>}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="adv-email" className="block text-xs font-medium text-[#8DA4C4]">
                    E-mail comercial *
                  </label>
                  <input
                    id="adv-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="contato@empresa.com.br"
                    className="w-full px-4 py-2.5 rounded-lg bg-[#08152B] border border-[#8DA4C4]/25 text-sm text-white focus:border-[#27D5F5] focus:outline-none"
                  />
                  {errors.email && <p className="text-xs text-rose-400">{errors.email}</p>}
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="adv-phone" className="block text-xs font-medium text-[#8DA4C4]">
                  WhatsApp / Telefone (opcional)
                </label>
                <input
                  id="adv-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="(49) 99999-0000"
                  className="w-full px-4 py-2.5 rounded-lg bg-[#08152B] border border-[#8DA4C4]/25 text-sm text-white focus:border-[#27D5F5] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="adv-msg" className="block text-xs font-medium text-[#8DA4C4]">
                  Como deseja divulgar sua marca ou evento? *
                </label>
                <textarea
                  id="adv-msg"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Conte sobre sua empresa, campanha promocional ou evento..."
                  className="w-full px-4 py-2.5 rounded-lg bg-[#08152B] border border-[#8DA4C4]/25 text-sm text-white focus:border-[#27D5F5] focus:outline-none"
                />
                {errors.message && <p className="text-xs text-rose-400">{errors.message}</p>}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 rounded-lg bg-[#E6BD62] text-[#08152B] font-semibold text-sm hover:bg-[#efd084] disabled:opacity-60 transition-colors"
              >
                {submitting ? 'Enviando...' : 'Solicitar mídia kit e valores'}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
};
