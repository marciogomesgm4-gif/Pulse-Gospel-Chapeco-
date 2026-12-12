import React from 'react';
import { RefreshCw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'Ocorreu um erro inesperado ao carregar esta seção.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#08152B] text-white flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-[#102744] border border-[#8DA4C4]/20 rounded-xl p-8 space-y-4">
            <h1 className="font-display text-2xl font-bold text-white">
              Algo interrompeu a exibição
            </h1>
            <p className="text-sm text-[#8DA4C4] leading-relaxed">
              Não foi possível concluir a operação solicitada. Você pode recarregar a página para restabelecer a conexão com a rádio.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#27D5F5] text-[#08152B] font-semibold text-sm hover:bg-[#4ee0fa] transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              Recarregar plataforma
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
