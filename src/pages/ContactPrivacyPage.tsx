import React, { useState } from 'react';
import { CheckCircle2, Facebook, Instagram, Mail, MapPin, MessageCircle, ShieldCheck, Youtube } from 'lucide-react';
import { submitContactMessage, trackStationMetric } from '../services/radioService';
import type { ContactMessage, StationConfig } from '../types/radio';
import { formatWhatsAppUrl, validateContactInput } from '../utils/radioLogic';

interface ContactPrivacyPageProps {
  stationConfig: StationConfig;
  initialView: 'contato' | 'privacidade';
}

export const ContactPrivacyPage: React.FC<ContactPrivacyPageProps> = ({
  stationConfig,
  initialView,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState<ContactMessage['subject']>('Atendimento');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const whatsappUrl = formatWhatsAppUrl(
    stationConfig.whatsappNumber,
    'Olá, Rádio Pulse Gospel Chapecó! Gostaria de falar com a equipe.',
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
      await submitContactMessage({ name, email, phone, subject, message });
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
    <div className="max-w-[1100px] mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-14 pb-24">
      <div className="space-y-2 border-b border-[#8DA4C4]/15 pb-6">
        <p className="text-xs font-medium text-[#27D5F5]">Atendimento e Transparência</p>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
          {initialView === 'privacidade' ? 'Política de Privacidade e LGPD' : 'Contato e Redes Sociais'}
        </h1>
        <p className="text-base text-[#8DA4C4] max-w-2xl">
          Canal direto com a equipe da {stationConfig.stationName} em {stationConfig.city}.
        </p>
      </div>

      {initialView === 'contato' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-[#102744]/60 border border-[#8DA4C4]/15 rounded-2xl p-6 space-y-5">
              <h2 className="font-display text-xl font-bold text-white">Canais Oficiais</h2>
              <div className="space-y-3 text-sm text-[#8DA4C4]">
                <p className="flex items-center gap-2.5">
                  <MapPin className="w-4 h-4 text-[#E6BD62] shrink-0" />
                  <span>{stationConfig.city}</span>
                </p>
                <p className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-[#27D5F5] shrink-0" />
                  <span>{stationConfig.contactEmail}</span>
                </p>
              </div>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => void trackStationMetric('whatsappClicks')}
                className="inline-flex items-center justify-center gap-2 w-full px-4 py-3 rounded-lg bg-[#16A34A] text-white font-semibold text-sm hover:bg-[#15803d] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Atendimento pelo WhatsApp</span>
              </a>

              <div className="pt-4 border-t border-[#8DA4C4]/15 space-y-2">
                <p className="text-xs font-medium text-[#8DA4C4]">Redes sociais</p>
                <div className="flex flex-wrap gap-2.5">
                  {stationConfig.instagramUrl && (
                    <a
                      href={stationConfig.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#08152B] border border-[#8DA4C4]/20 text-xs font-medium text-white hover:border-[#27D5F5]"
                    >
                      <Instagram className="w-3.5 h-3.5 text-[#E6BD62]" />
                      <span>Instagram</span>
                    </a>
                  )}
                  {stationConfig.facebookUrl && (
                    <a
                      href={stationConfig.facebookUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#08152B] border border-[#8DA4C4]/20 text-xs font-medium text-white hover:border-[#27D5F5]"
                    >
                      <Facebook className="w-3.5 h-3.5 text-[#27D5F5]" />
                      <span>Facebook</span>
                    </a>
                  )}
                  {stationConfig.youtubeUrl && (
                    <a
                      href={stationConfig.youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#08152B] border border-[#8DA4C4]/20 text-xs font-medium text-white hover:border-[#27D5F5]"
                    >
                      <Youtube className="w-3.5 h-3.5 text-rose-400" />
                      <span>YouTube</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-[#102744]/60 border border-[#8DA4C4]/20 rounded-2xl p-6 sm:p-8">
            {submitted ? (
              <div className="space-y-3 py-4">
                <div className="inline-flex items-center gap-2 text-[#27D5F5] font-bold text-lg">
                  <CheckCircle2 className="w-6 h-6" />
                  <span>Mensagem enviada!</span>
                </div>
                <p className="text-sm text-[#8DA4C4]">
                  Obrigado por entrar em contato com a Rádio Pulse Gospel Chapecó. Responderemos em breve.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="text-sm font-semibold text-[#E6BD62] hover:underline"
                >
                  Enviar outra mensagem
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <h2 className="font-display text-xl font-bold text-white">Envie uma mensagem</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="cnt-name" className="block text-xs font-medium text-[#8DA4C4]">
                      Nome completo *
                    </label>
                    <input
                      id="cnt-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-lg bg-[#08152B] border border-[#8DA4C4]/25 text-sm text-white focus:border-[#27D5F5] focus:outline-none"
                    />
                    {errors.name && <p className="text-xs text-rose-400">{errors.name}</p>}
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="cnt-email" className="block text-xs font-medium text-[#8DA4C4]">
                      E-mail *
                    </label>
                    <input
                      id="cnt-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-lg bg-[#08152B] border border-[#8DA4C4]/25 text-sm text-white focus:border-[#27D5F5] focus:outline-none"
                    />
                    {errors.email && <p className="text-xs text-rose-400">{errors.email}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="cnt-phone" className="block text-xs font-medium text-[#8DA4C4]">
                      Telefone / WhatsApp
                    </label>
                    <input
                      id="cnt-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-lg bg-[#08152B] border border-[#8DA4C4]/25 text-sm text-white focus:border-[#27D5F5] focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="cnt-subject" className="block text-xs font-medium text-[#8DA4C4]">
                      Assunto
                    </label>
                    <select
                      id="cnt-subject"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value as ContactMessage['subject'])}
                      className="w-full px-4 py-2.5 rounded-lg bg-[#08152B] border border-[#8DA4C4]/25 text-sm text-white focus:border-[#27D5F5] focus:outline-none"
                    >
                      <option value="Atendimento">Atendimento ao Ouvinte</option>
                      <option value="Anunciar na Rádio">Anunciar na Rádio</option>
                      <option value="Igreja Parceira">Igreja ou Ministério Parceiro</option>
                      <option value="Outro">Outro Assunto</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="cnt-msg" className="block text-xs font-medium text-[#8DA4C4]">
                    Mensagem *
                  </label>
                  <textarea
                    id="cnt-msg"
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-lg bg-[#08152B] border border-[#8DA4C4]/25 text-sm text-white focus:border-[#27D5F5] focus:outline-none"
                  />
                  {errors.message && <p className="text-xs text-rose-400">{errors.message}</p>}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-3 rounded-lg bg-[#27D5F5] text-[#08152B] font-semibold text-sm hover:bg-[#5ce0f8] disabled:opacity-60 transition-colors"
                >
                  {submitting ? 'Enviando...' : 'Enviar mensagem'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* LGPD Privacy Section */}
      <section className="bg-[#102744]/45 border border-[#8DA4C4]/15 rounded-2xl p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2.5 text-[#E6BD62] font-display font-bold text-lg">
          <ShieldCheck className="w-5 h-5" />
          <h2>Política de Privacidade e Proteção de Dados (LGPD)</h2>
        </div>
        <div className="space-y-3 text-sm text-[#8DA4C4] leading-relaxed">
          <p>
            A <strong className="text-white">{stationConfig.stationName}</strong> respeita a privacidade de seus ouvintes, anunciantes e parceiros em total conformidade com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018).
          </p>
          <p>
            1. <strong className="text-white">Coleta de Dados:</strong> Os dados informados nos formulários de pedidos musicais, contato comercial, pedidos de oração e testemunhos (nome, cidade, e-mail ou telefone) são utilizados exclusivamente para atendimento ao ouvinte, execução na programação ao vivo ou resposta comercial.
          </p>
          <p>
            2. <strong className="text-white">Moderação e Exibição Pública:</strong> Pedidos de oração e testemunhos passam por moderação prévia antes de serem publicados no mural. Dados privados de contato (como e-mail e telefone) nunca são exibidos publicamente.
          </p>
          <p>
            3. <strong className="text-white">Direitos do Titular:</strong> Você pode solicitar a atualização ou exclusão de seus dados enviados à plataforma a qualquer momento pelo e-mail <span className="text-white">{stationConfig.contactEmail}</span>.
          </p>
        </div>
      </section>
    </div>
  );
};
