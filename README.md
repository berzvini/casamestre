# CasaMestre

Da ideia ao feito. Sua casa, passo a passo.

Aplicativo web instalável (PWA) para ver, montar em 3D e planejar melhorias em casa: ambientes prontos, montador por módulos, plano de obra e guias. Funciona no celular, sem conta, sem servidor e sem internet depois da primeira abertura.

- **Usar:** [COMO-USAR.md](COMO-USAR.md)
- **Situação e pendências:** [STATUS.md](STATUS.md)
- **Como funciona por dentro:** [ARQUITETURA.md](ARQUITETURA.md)
- **O que há no acervo:** [CATALOGO.md](CATALOGO.md) · [FONTES.md](FONTES.md)
- **Segurança e privacidade:** [SEGURANCA.md](SEGURANCA.md)
- **Testes:** [RELATORIO-TESTES.md](RELATORIO-TESTES.md)

## Desenvolver

Node 20.19 ou mais novo.

```
npm ci
npm run dev        # desenvolvimento
npm test           # testes do motor e do armazenamento
npm run build      # gera dist/
npm run e2e        # navegador real, sobre dist/ (requer Playwright)
npm run catalogo   # confere referências e regenera CATALOGO.md
```

No Windows: `INICIAR.bat` abre o app e `BUILD.bat` testa e compila.

## Publicar de graça

`dist/` é estático e usa caminhos relativos: serve em qualquer hospedagem com HTTPS. O fluxo `.github/workflows/publicar.yml` testa e publica no GitHub Pages a cada envio para `main`. Uma única vez, em Settings > Pages > Source, escolha **GitHub Actions**.
