import { acharCaixa, cinza } from './achar'
import type { Modo } from './camera'
self.onmessage = (e: MessageEvent<{ px: Uint8ClampedArray; w: number; h: number; modo: Modo; f35?: number }>) => { const { px, w, h, modo, f35 } = e.data; self.postMessage(acharCaixa(cinza(px, w, h), modo, f35)) }
