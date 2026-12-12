import type {
  CommunityPost,
  NewsItem,
  Program,
  Sponsor,
  StationConfig,
  StationMetrics,
} from '../types/radio';

export const OFFICIAL_LOGO_IMAGE = '/assets/aistudio/1796889198430_fd360e6c.jpg';
export const STUDIO_BANNER_IMAGE = '/src/assets/images/hero_radio_studio_1797026138148.jpg';
export const HERO_STUDIO_IMAGE = OFFICIAL_LOGO_IMAGE;
export const PROGRAM_MANHA_IMAGE = '/src/assets/images/program_manha_fe_1797026140106.jpg';
export const PROGRAM_ADORACAO_IMAGE = '/src/assets/images/program_adoracao_pulse_1797026139786.jpg';
export const PROGRAM_PALAVRA_IMAGE = '/src/assets/images/program_palavra_vida_1797026140335.jpg';
export const NEWS_EVENTO_IMAGE = '/src/assets/images/news_evento_chapeco_1797026139441.jpg';
export const BRAND_EMBLEM_IMAGE = OFFICIAL_LOGO_IMAGE;

export const DEFAULT_STATION_CONFIG: StationConfig = {
  stationName: 'Rádio Pulse Gospel Chapecó',
  slogan: 'O som da fé que move você. Sintonize a Fé, Sinta a Vida.',
  streamUrl: 'https://ouvir.suaradio.workers.dev/radio-pulse-gospel-chapeco',
  currentTrack: 'Ao Vivo · Programação Cristã 24 Horas',
  whatsappNumber: '5549999554354',
  instagramUrl: 'https://instagram.com',
  facebookUrl: 'https://facebook.com',
  youtubeUrl: 'https://youtube.com',
  contactEmail: 'contato@pulsegospelchapeco.com.br',
  city: 'Chapecó – Santa Catarina',
  aboutText:
    'A Rádio Pulse Gospel Chapecó nasceu com o propósito de levar música gospel de excelência, a Palavra de Deus, esperança e comunhão para Chapecó, todo o Oeste Catarinense e ouvintes pelo Brasil. Nossa programação 24 horas une louvor contemporâneo, devocionais diários, intercessão pela comunidade e espaço aberto para igrejas e ministérios locais.',
};

export const DEFAULT_PROGRAMS: Program[] = [
  {
    id: 'prog_madrugada_graca',
    title: 'Madrugada com Graça',
    host: 'AutoDJ Pulse Worship',
    description: 'Sequência contínua de louvor instrumental, adoração profunda e mensagens curtas de paz para quem vigia ou trabalha na madrugada.',
    startTime: '00:00',
    endTime: '06:00',
    days: ['seg', 'ter', 'qua', 'qui', 'sex', 'sab', 'dom'],
    imageUrl: PROGRAM_ADORACAO_IMAGE,
    isActive: true,
  },
  {
    id: 'prog_manha_fe',
    title: 'Manhã de Fé Chapecó',
    host: 'Pr. Lucas Almeida',
    description: 'Comece o dia na presença de Deus com devocional matinal, leitura bíblica comentada, oração pelas famílias e os grandes sucessos do gospel nacional.',
    startTime: '06:00',
    endTime: '09:00',
    days: ['seg', 'ter', 'qua', 'qui', 'sex'],
    imageUrl: PROGRAM_MANHA_IMAGE,
    isActive: true,
  },
  {
    id: 'prog_pulse_louvor',
    title: 'Pulse Louvor & Conexão',
    host: 'Camila Rocha',
    description: 'Interatividade total com os ouvintes de Chapecó e região: pedidos musicais ao vivo, recados de aniversário e os lançamentos da música cristã.',
    startTime: '09:00',
    endTime: '12:00',
    days: ['seg', 'ter', 'qua', 'qui', 'sex'],
    imageUrl: STUDIO_BANNER_IMAGE,
    isActive: true,
  },
  {
    id: 'prog_palavra_vida',
    title: 'Palavra & Vida no Ar',
    host: 'Pra. Débora Martins',
    description: 'Estudos bíblicos práticos para o dia a dia, entrevistas com líderes cristãos do Oeste Catarinense e orientações para a família.',
    startTime: '12:00',
    endTime: '15:00',
    days: ['seg', 'ter', 'qua', 'qui', 'sex'],
    imageUrl: PROGRAM_PALAVRA_IMAGE,
    isActive: true,
  },
  {
    id: 'prog_tarde_esperanca',
    title: 'Tarde de Esperança',
    host: 'Rafael Nogueira',
    description: 'Companhia certa para o trabalho e para o trânsito com clássicos inesquecíveis do louvor, reflexões rápidas e notícias da comunidade.',
    startTime: '15:00',
    endTime: '18:30',
    days: ['seg', 'ter', 'qua', 'qui', 'sex'],
    imageUrl: PROGRAM_ADORACAO_IMAGE,
    isActive: true,
  },
  {
    id: 'prog_hora_oracao',
    title: 'Hora do Clamor & Testemunhos',
    host: 'Pr. Lucas Almeida & Equipe',
    description: 'Momento dedicado exclusivamente à intercessão pelos pedidos recebidos na plataforma, leitura de testemunhos aprovados e oração pelas cidades.',
    startTime: '18:30',
    endTime: '20:30',
    days: ['seg', 'ter', 'qua', 'qui', 'sex', 'dom'],
    imageUrl: NEWS_EVENTO_IMAGE,
    isActive: true,
  },
  {
    id: 'prog_noite_adoracao',
    title: 'Noite de Adoração Pulse',
    host: 'Ministério Pulse',
    description: 'Adoração ao vivo, sessões acústicas e mensagens edificantes para encerrar o dia em comunhão.',
    startTime: '20:30',
    endTime: '23:59',
    days: ['seg', 'ter', 'qua', 'qui', 'sex', 'sab', 'dom'],
    imageUrl: PROGRAM_ADORACAO_IMAGE,
    isActive: true,
  },
  {
    id: 'prog_sabado_jovem',
    title: 'Sábado Pulse Jovem',
    host: 'Thiago & Larissa',
    description: 'Música gospel jovem, pop worship, agenda de congressos em Santa Catarina e bate-papo sobre propósito e fé.',
    startTime: '08:00',
    endTime: '14:00',
    days: ['sab'],
    imageUrl: STUDIO_BANNER_IMAGE,
    isActive: true,
  },
  {
    id: 'prog_sabado_culto',
    title: 'Clássicos da Harpa & Adoração',
    host: 'Pr. Mateus Ferreira',
    description: 'Hinos históricos, corinhos congregacionais e mensagens de consolo que marcaram gerações.',
    startTime: '14:00',
    endTime: '20:30',
    days: ['sab'],
    imageUrl: PROGRAM_MANHA_IMAGE,
    isActive: true,
  },
  {
    id: 'prog_domingo_celebra',
    title: 'Domingo de Celebração',
    host: 'Equipe Pulse Chapecó',
    description: 'Programação especial de domingo preparando os corações para os cultos nas igrejas parceiras de Chapecó e região.',
    startTime: '06:00',
    endTime: '18:30',
    days: ['dom'],
    imageUrl: NEWS_EVENTO_IMAGE,
    isActive: true,
  },
];

export const DEFAULT_NEWS: NewsItem[] = [
  {
    id: 'news_vigilia_chapeco',
    title: 'Grande Noite de Adoração e Oração pela Cidade em Chapecó',
    summary: 'Igrejas e ministérios do Oeste Catarinense se reúnem no próximo sábado para uma noite especial de louvor e intercessão pelas famílias.',
    content:
      'A Rádio Pulse Gospel Chapecó apoia e transmite flashes ao vivo da Grande Noite de Adoração e Oração pela Cidade. O encontro reunirá pastores, ministérios de louvor locais e famílias de toda a região para um momento de unidade, adoração e ação social. A entrada é gratuita e haverá arrecadação solidária de alimentos não perecíveis.',
    category: 'Evento',
    eventDate: '19 Dez · 19h30',
    imageUrl: NEWS_EVENTO_IMAGE,
    published: true,
  },
  {
    id: 'news_nova_grade',
    title: 'Nova Temporada da Programação Matinal com Participação ao Vivo',
    summary: 'O programa Manhã de Fé Chapecó agora conta com bloco ampliado para pedidos musicais e orações via WhatsApp.',
    content:
      'A partir desta semana, os ouvintes que sintonizam a Rádio Pulse Gospel entre 06h e 09h podem participar diretamente enviando pedidos de oração e louvores pelo formulário da plataforma ou pelo nosso canal oficial de WhatsApp.',
    category: 'Programação',
    eventDate: 'Seg a Sex · 06h',
    imageUrl: PROGRAM_MANHA_IMAGE,
    published: true,
  },
  {
    id: 'news_campanha_inverno',
    title: 'Campanha Solidária de Apoio às Famílias do Oeste Catarinense',
    summary: 'Participe da rede de solidariedade conectando empresas parceiras e projetos sociais cristãos em Chapecó.',
    content:
      'A Rádio Pulse Gospel está mobilizando ouvintes, anunciantes e igrejas parceiras para fortalecer projetos sociais que atendem famílias em situação de vulnerabilidade em Chapecó e municípios vizinhos.',
    category: 'Comunidade',
    eventDate: 'Em andamento',
    imageUrl: PROGRAM_PALAVRA_IMAGE,
    published: true,
  },
];

export const DEFAULT_COMMUNITY_POSTS: CommunityPost[] = [
  {
    id: 'post_pray_1',
    type: 'prayer',
    authorName: 'Mariana Souza',
    city: 'Chapecó - SC',
    title: 'Oração pela saúde e recuperação do meu pai',
    content: 'Peço à família Pulse Gospel que ore pela cirurgia do meu pai nesta semana no Hospital Regional. Cremos na cura e na paz que vem do Senhor.',
    isSpecialPrayer: true,
    status: 'approved',
    prayCount: 42,
  },
  {
    id: 'post_pray_2',
    type: 'prayer',
    authorName: 'Eduardo & Carla',
    city: 'Xanxerê - SC',
    title: 'Direção de Deus para nova porta de emprego',
    content: 'Estamos orando por uma oportunidade profissional na região e agradecemos por toda a equipe interceder conosco durante a Hora do Clamor.',
    isSpecialPrayer: false,
    status: 'approved',
    prayCount: 28,
  },
  {
    id: 'post_testimony_1',
    type: 'testimony',
    authorName: 'Fernanda Oliveira',
    city: 'Chapecó - SC',
    title: 'Restauração no lar através da Palavra no Ar',
    content: 'Estava passando por um momento muito difícil em casa quando ouvi uma ministração ao meio-dia na Rádio Pulse Gospel. Deus falou ao meu coração, começamos a orar juntos em família e hoje vivemos um tempo novo de paz.',
    isSpecialPrayer: false,
    status: 'approved',
    prayCount: 64,
  },
  {
    id: 'post_testimony_2',
    type: 'testimony',
    authorName: 'Lucas Ribeiro',
    city: 'Concórdia - SC',
    title: 'Cura e gratidão após meses de tratamento',
    content: 'Enviei meu pedido de oração há três meses pela rádio. Hoje recebi a alta médica completa e faço questão de glorificar a Deus com todos os ouvintes.',
    isSpecialPrayer: false,
    status: 'approved',
    prayCount: 51,
  },
];

export const DEFAULT_SPONSORS: Sponsor[] = [
  {
    id: 'spon_khronos_seguranca',
    companyName: 'Khronos Segurança',
    description:
      'Soluções completas em segurança eletrônica, monitoramento 24 horas e proteção patrimonial para empresas e famílias em Chapecó e região.',
    whatsapp: '',
    ctaUrl: '',
    tier: 'master',
    active: true,
  },
  {
    id: 'spon_banserv_servicos',
    companyName: 'Banserv Serviços',
    description:
      'Serviços especializados de portaria, controle de acesso, conservação e facilidades para empresas e condomínios no Oeste Catarinense.',
    whatsapp: '',
    ctaUrl: '',
    tier: 'master',
    active: true,
  },
  {
    id: 'spon_livraria_graca',
    companyName: 'Livraria & Papelaria Graça Chapecó',
    description: 'Bíblias de estudo, literatura cristã, presentes e materiais para escola bíblica no centro de Chapecó.',
    whatsapp: '5549999112233',
    ctaUrl: '',
    tier: 'apoio',
    active: true,
  },
];

export const DEFAULT_METRICS: StationMetrics = {
  totalPlays: 1284,
  whatsappClicks: 342,
  scheduleViews: 890,
};
