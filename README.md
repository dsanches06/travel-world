# 🌍 TravelWorld

Uma aplicação web para descobrir países e destinos turísticos através de uma experiência visual e interativa. Desenvolvido inicialmente durante um estágio profissional, o projeto foi revisitado e evoluído para integrar o meu portefólio.

**[Experimentar a aplicação](https://travel-world-sooty-phi.vercel.app/)** · **[Ver código-fonte](https://github.com/dsanches06/travel-world)**

## Capturas de ecrã

### Página inicial — desktop

![Página inicial do TravelWorld em desktop](./public/desktop.png)

### Informação de um país — desktop

![Cartão com informação de um país no mapa](./public/desktop-detail.png)

### Página inicial — mobile

<p align="center">
  <img src="./public/mobile.png" alt="Página inicial do TravelWorld num dispositivo móvel" width="280" />
</p>

## Funcionalidades

- Mapa-múndi interativo em desktop e globo rotativo em dispositivos móveis.
- Seleção e pesquisa de países, com informação sobre capital, região, população e moeda.
- Consulta das condições meteorológicas atuais na capital ou cidade representativa.
- Catálogo de países com filtros por continente, ordenação alfabética e paginação de 12 cartões.
- Favoritos guardados no armazenamento local do navegador.
- Interface responsiva e alternância entre tema claro e escuro.
- Carregamento progressivo com skeletons para reduzir deslocamentos inesperados na interface.

## Tecnologias e serviços

- **React**, **TypeScript** e **Vite**
- **D3-Geo**, **TopoJSON** e **World Atlas** para os mapas
- **countries.dev** para os dados dos países
- **Open-Meteo** para geocodificação e meteorologia atual
- **Pexels** para imagens de destinos e **FlagCDN** para bandeiras
- **Lucide React** e **Font Awesome** para ícones
- **Vercel** para alojamento da aplicação

Os serviços de dados e as imagens externas necessitam de ligação à internet.

## Executar localmente

É necessário ter Node.js e npm instalados.

```bash
npm install
npm run dev
```

O Vite disponibiliza a aplicação, por predefinição, em `http://localhost:5173`.

### Comandos disponíveis

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Inicia o servidor de desenvolvimento |
| `npm run build` | Executa a verificação TypeScript e cria a versão de produção |
| `npm run lint` | Analisa o código com Oxlint |
| `npm run preview` | Pré-visualiza a versão de produção |

## Próximos passos

A autenticação com Google e a sincronização dos favoritos entre dispositivos estão planeadas para uma fase futura. Atualmente, os favoritos ficam guardados apenas no navegador utilizado.

## Contacto

- [GitHub](https://github.com/dsanches06/travel-world)
- [LinkedIn](https://www.linkedin.com/in/danilson-sanches/)
