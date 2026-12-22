# Agenda Semanal — Desafio Analu

Solução para o desafio **Agenda com dropdown** (Product Engineer Intern — Analu).

**Demo online:** https://agenda-com-dropdown.vercel.app/

A tela permite que a equipe da clínica navegue pela agenda semanal, filtre consultas e aja sobre cada atendimento sem sair da página, usando um menu de ações (`⋯`) acessível construído do zero e alinhado à identidade visual da Analu.

---

## Como rodar

Pré-requisitos: **Node.js 18+** e **npm**.

```bash
npm install
npm run dev
```

Acesse `http://localhost:3000`.

### Testes

```bash
npm test
```

---

## O que foi entregue

- **Navegação semanal:** semana anterior, próxima semana e botão `Hoje` (com destaque visual quando fora da data atual) + indicador relativo de semana (`Esta semana`, `Semana passada`, `Próxima semana`).
- **Faixa dos 7 dias:** contagem de consultas por dia e seleção individual.
- **Filtros e busca:** busca por nome do paciente (ignorando acentos), filtro por profissional e filtro pelos 5 status.
- **Menu de ações (`⋯`) do zero:** implementado sem bibliotecas de dropdown, seguindo o padrão [Menu Button do WAI-ARIA](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/).
- **Regras de negócio testadas:** matriz de ações isolada em função pura (`src/domain/menu-rules.ts`) com 9 testes unitários em Vitest.
- **Dados 100% fictícios:** 3 profissionais e 36 consultas fictícias (LGPD), geradas com datas relativas à semana atual.
- **Bônus implementados:**
  - Modal de confirmação ao cancelar e modal de remarcação com escolha de data e horário.
  - Persistência do dia selecionado e filtros na URL (`useSearchParams`).
  - Layout responsivo para mobile.

---

## Decisões técnicas e de produto

- **Regras isoladas da interface:** `getMenuActions(appointment, now)` decide o que está habilitado/desabilitado fora do React. Como caso de borda, `scheduledAt === now` é tratado como horário já passado (`<=`).
- **Dropdown acessível e sem corte na tela:** `ActionMenu` (`src/components/ActionMenu.tsx`) controla `aria-haspopup`, `aria-expanded`, `role="menu"`, `role="menuitem"` e `aria-disabled`, suporta clique, `Enter`, `Espaço`, `Esc` e navegação por setas pulando itens desabilitados (devolvendo foco ao botão `⋯` ao fechar). O menu usa `createPortal` + `position: fixed` calculado via `getBoundingClientRect()` para inverter e abrir para cima quando falta espaço na borda inferior.
- **Mock sempre coerente:** as datas são relativas à semana atual e há uma trava para impedir que consultas futuras apareçam como `Realizada` ou `Não compareceu` dependendo da hora em que o projeto for aberto.
- **UI e leitura rápida:** layout em Grid no desktop para manter horários, pacientes, profissionais e badges alinhados em colunas fixas, respeitando a estética neutra da Analu com acento laranja pontual.

---

## O que ficou de fora (e por quê)

- **API fake com atualização otimista e falhas simuladas:** mantido em estado local para priorizar a confiabilidade do menu acessível e dos fluxos de ação.
- **Fuso horário explícito (`America/Sao_Paulo`) e testes E2E com Playwright:** próximos passos naturais para validar navegação por teclado ponta a ponta e consistência entre fusos diferentes.
- **Visão mensal:** mantida fora do escopo por se tratar de uma tela operacional semanal.

---

## Stack

- **Next.js (App Router) + React + TypeScript:** mesma base do painel da Analu, com tipagem estrita nas regras e nos modelos.
- **Tailwind CSS:** agilidade e consistência visual no desktop e mobile.
- **Sem bibliotecas de dropdown (Radix/shadcn/Headless UI):** atendendo à regra principal do desafio; filtros mantidos com `<select>` nativo.
- **Lucide React:** ícones leves alinhados ao visual minimalista.
- **Vitest:** execução rápida de testes unitários em TypeScript para as regras de negócio.