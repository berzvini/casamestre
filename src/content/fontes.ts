import type { Source } from '../domain/types'
/* 'indicada' = referência oficial recomendada, NÃO acessada durante a redação. Só mude para 'consultada' após ler a página e registrar a data. */
export const FONTES: Source[] = [
  { id: 'anvisa-misturas', titulo: 'Misturar produtos de limpeza não é uma boa ideia e pode ser perigoso', orgao: 'Anvisa', url: 'https://www.gov.br/anvisa/pt-br/assuntos/noticias-anvisa/2026/misturar-produtos-de-limpeza-nao-e-uma-boa-ideia-e-pode-ser-perigoso', situacao: 'consultada', acesso: '2026-12-22', nota: 'Não misturar sem indicação do rótulo; sair, ventilar e não neutralizar; Disque-Intoxicação.' },
  { id: 'anvisa', titulo: 'Portal da Anvisa: saneantes', orgao: 'Anvisa', url: 'https://www.gov.br/anvisa/', situacao: 'indicada', nota: 'Regularização e rótulo de produtos de limpeza.' },
  { id: 'mte-nr', titulo: 'Normas regulamentadoras (NR-10, NR-35 e outras)', orgao: 'Ministério do Trabalho e Emprego', url: 'https://www.gov.br/trabalho-e-emprego/pt-br/acesso-a-informacao/participacao-social/conselhos-e-orgaos-colegiados/comissao-tripartite-partitaria-permanente/normas-regulamentadora/normas-regulamentadoras-vigentes', situacao: 'indicada', nota: 'Segurança em eletricidade e trabalho em altura.' },
  { id: 'fabricante', titulo: 'Rótulo, manual ou ficha técnica do produto que você tem', orgao: 'Fabricante', url: '', situacao: 'indicada', nota: 'Prevalece sobre qualquer orientação geral do app.' }
]
export const fonte = (id: string) => FONTES.find(f => f.id === id)
