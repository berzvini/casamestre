export const CATEGORIAS: { id: string; nome: string; desc: string }[] = [
  { id: 'limpeza', nome: 'Limpeza e manchas', desc: 'Tecidos, pisos, vidros, inox e paredes' }, { id: 'lavanderia', nome: 'Lavanderia', desc: 'Etiquetas, manchas e secagem' },
  { id: 'pintura', nome: 'Pintura e decoração', desc: 'Preparar, calcular e pintar' }, { id: 'pisos', nome: 'Pisos e revestimentos', desc: 'Calcular, conservar e comparar' },
  { id: 'alvenaria', nome: 'Alvenaria', desc: 'Entender e estimar' }, { id: 'bancadas', nome: 'Bancadas e cozinha', desc: 'Layout e medidas' },
  { id: 'forros', nome: 'Forros e tetos', desc: 'Comparar e planejar' }, { id: 'portas', nome: 'Portas e janelas', desc: 'Ajustes e conservação' },
  { id: 'madeira', nome: 'Madeira e marcenaria', desc: 'Peças simples e retalhos' }, { id: 'hidraulica', nome: 'Hidráulica', desc: 'Sintomas e economia de água' },
  { id: 'eletrica', nome: 'Elétrica e iluminação', desc: 'Planejar e contratar' }, { id: 'jardim', nome: 'Jardim', desc: 'Vasos, canteiros e cuidados' },
  { id: 'quintal', nome: 'Quintal e área gourmet', desc: 'Quiosque, varanda e pátio' }, { id: 'organizacao', nome: 'Organização', desc: 'Armários, cabos e desapego' },
  { id: 'reuso', nome: 'Reaproveitamento', desc: 'Sobras e descarte' }, { id: 'conforto', nome: 'Conforto térmico e acústico', desc: 'Calor, frio e ruído' },
  { id: 'conservacao', nome: 'Conservação', desc: 'Rotinas e prevenção' }, { id: 'seguranca', nome: 'Segurança doméstica', desc: 'Prevenir acidentes' },
  { id: 'ferramentas', nome: 'Ferramentas e materiais', desc: 'Conhecer e cuidar' }, { id: 'orcamento', nome: 'Orçamento de reforma', desc: 'Escopo, preço e contratação' },
  { id: 'banheiros', nome: 'Banheiros', desc: 'Limpeza e organização' }, { id: 'sala', nome: 'Sala e quartos', desc: 'Layout e decoração' },
  { id: 'garagem', nome: 'Garagem e oficina', desc: 'Bancada e ferramentas' }, { id: 'diagnostico', nome: 'Sintomas da casa', desc: 'Umidade, fissuras e bolhas' },
  { id: 'especializados', nome: 'Projetos especializados', desc: 'Preparar para o profissional' }
]
export const LOCAIS: { id: string; nome: string }[] = [['cozinha', 'Cozinha'], ['banheiro', 'Banheiro'], ['quarto', 'Quarto'], ['sala', 'Sala'], ['lavanderia', 'Lavanderia'], ['garagem', 'Garagem'], ['varanda', 'Varanda'], ['quiosque', 'Quiosque'], ['jardim', 'Jardim'], ['externa', 'Área externa'], ['casa', 'Casa inteira']].map(([id, nome]) => ({ id, nome }))
export const nomeCat = (id: string) => CATEGORIAS.find(c => c.id === id)?.nome ?? id
export const nomeLocal = (id: string) => LOCAIS.find(c => c.id === id)?.nome ?? id
