import type { ExtractedPage } from './pdf'

export const demoDocument: { name: string; pages: ExtractedPage[] } = {
  name: 'manual-da-empresa-demo.pdf',
  pages: [
    {
      page: 1,
      text: 'Manual interno da TechDemo. A TechDemo foi fundada em 2019 em São Paulo e hoje tem 84 colaboradores. Nossa missão é criar software simples para pequenas empresas. O horário de trabalho é das 9h às 18h, de segunda a sexta, com 1 hora de almoço. Trabalhamos em modelo híbrido: terças e quintas no escritório, os demais dias em home office. O escritório fica na Avenida Paulista, 1000, e o vale-transporte cobre o trajeto de metrô.',
    },
    {
      page: 2,
      text: 'Benefícios e férias. Todos os colaboradores recebem vale-refeição de R$ 1.100 por mês e plano de saúde integral, sem coparticipação. Após 12 meses de empresa, cada pessoa tem direito a 30 dias de férias, que podem ser divididos em até três períodos. A TechDemo também oferece um auxílio home office de R$ 250 mensais e um orçamento anual de R$ 3.000 para cursos e certificações. O bônus anual pode chegar a dois salários, conforme as metas da empresa.',
    },
    {
      page: 3,
      text: 'Processo de contratação e crescimento. O processo seletivo tem quatro etapas: conversa inicial, teste técnico, entrevista com a liderança e proposta. O teste técnico é um projeto prático de até 4 horas, feito em casa, sem limite de linguagem. Revisões de salário acontecem todo mês de março. Para crescer na TechDemo, valorizamos autonomia, comunicação clara e entrega contínua. Quem completa 2 anos de empresa pode participar do programa de mentoria como mentor.',
    },
  ],
}