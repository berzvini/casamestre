import { useState } from 'react'
import { FEITOS, JUNTAS, aceitaFeito, feito } from '../montagem/tampos'
import { furosDe } from '../montagem/alvenaria'
import type { Mod, Montagem } from '../montagem/tipos'
import { Aviso } from '../components/ui'
import { Figura } from '../components/tutorial'
/** Tampos que a própria pessoa faz sem concreto, e o jeito de juntar as tábuas. */
export function TamposFeitos({ ms, g, tampo, junta, set }: { ms: Mod[]; g: Montagem; tampo: string; junta?: string; set: (tampo: string, junta?: string) => void }) {
  const [fam, setFam] = useState<'madeira' | 'placa'>(feito(tampo)?.fam ?? 'madeira'), a = feito(tampo), alvo = ms.filter(m => aceitaFeito(m.t)), furo = alvo.some(m => furosDe(m).length > 0), j = JUNTAS.find(x => x.id === junta) ?? JUNTAS[0]; if (!alvo.length) return null
  return <div className="tampos-f"><h3>Faça você mesmo, sem concreto</h3>
    <div className="fichas" role="group" aria-label="Tipo de tampo">{([['madeira', 'De madeira'], ['placa', 'Com placa por baixo']] as const).map(([v, n]) => <button type="button" key={v} aria-pressed={fam === v} onClick={() => setFam(v)}>{n}</button>)}</div>
    <div className="tampos" role="group" aria-label="Tampo feito em casa">{FEITOS.filter(f => f.fam === fam).map(f => { const nao = f.semFuro && furo; return <button type="button" key={f.id} disabled={nao} aria-pressed={tampo === f.id} onClick={() => set(f.id, junta)}><img src={`./acabamentos/${f.id}.webp`} alt="" loading="lazy" width={100} height={100} /><strong>{f.nome}</strong><small>{nao ? 'Não serve com pia ou cooktop.' : f.frase}</small><em>{f.nivel}</em></button> })}</div>
    {a?.junta && <><h3>Como juntar as tábuas</h3><p className="ajuda">Todas ficam no mesmo nível. Muda o trabalho e a ferramenta.</p><div className="tampos juntas" role="group" aria-label="Junta das tábuas">{JUNTAS.map(x => <button type="button" key={x.id} aria-pressed={j.id === x.id} onClick={() => set(tampo, x.id)}><img src={`./figuras/${x.img}.webp`} alt="" loading="lazy" width={240} height={180} /><strong>{x.nome}</strong><small>{x.frase}</small></button>)}</div><div className="junta-v"><Figura f={j.img} alt={`Junta: ${j.nome}`} /></div></>}
    {a && <Aviso titulo={a.fam === 'madeira' ? 'Madeira pede cuidado' : 'A placa não pode molhar'}><p>{a.fam === 'madeira' ? 'Use madeira seca. Proteja todos os lados e refaça a proteção quando a gota de água parar de ficar em pé. Panela quente marca.' : 'Use compensado naval e sele as bordas e os recortes.'}{g.base !== 'interno' ? ' Aqui é aberto: peça tudo próprio para área externa.' : ''}</p></Aviso>}</div>
}
