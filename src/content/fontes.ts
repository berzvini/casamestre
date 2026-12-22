import type { Source } from '../domain/types'
/* 'indicada' = referência oficial recomendada, NÃO acessada durante a redação. Só mude para 'consultada' após ler a página e registrar a data. */
export const FONTES: Source[] = [
  { id: 'anvisa-misturas', titulo: 'Misturar produtos de limpeza não é uma boa ideia e pode ser perigoso', orgao: 'Anvisa', url: 'https://www.gov.br/anvisa/pt-br/assuntos/noticias-anvisa/2026/misturar-produtos-de-limpeza-nao-e-uma-boa-ideia-e-pode-ser-perigoso', situacao: 'indicada', nota: 'Riscos de combinar saneantes.' },
  { id: 'anvisa', titulo: 'Portal da Anvisa: saneantes', orgao: 'Anvisa', url: 'https://www.gov.br/anvisa/', situacao: 'indicada', nota: 'Regularização e rótulo de produtos de limpeza.' },
  { id: 'mte-nr', titulo: 'Normas regulamentadoras (NR-10, NR-35 e outras)', orgao: 'Ministério do Trabalho e Emprego', url: 'https://www.gov.br/trabalho-e-emprego/', situacao: 'indicada', nota: 'Segurança em eletricidade e trabalho em altura.' },
  { id: 'fabricante', titulo: 'Rótulo, manual ou ficha técnica do produto que você tem', orgao: 'Fabricante', url: '', situacao: 'indicada', nota: 'Prevalece sobre qualquer orientação geral do app.' }
]
export const fonte = (id: string) => FONTES.find(f => f.id === id)
