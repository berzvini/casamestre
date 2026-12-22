import { z } from 'zod'
// A CSP proíbe código gerado em tempo de execução. Precisa rodar antes de qualquer schema.
z.config({ jitless: true })
