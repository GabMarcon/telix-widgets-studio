# Regras Permanentes — `telix-widgets-studio`

## 1. Contexto
- **Plataforma:** Telix (ThingsBoard v4.3.0) para monitoramento geotécnico.
- **Ativos (Assets):** Sensores/instrumentos (piezômetros, INAs, corda vibrante, tiltímetros).
- **Dispositivos (Devices):** Dataloggers Sirius.

## 2. Fluxo de Perfis (Importante)
- **Criação e Atualização (Sysadmin):** Todos os widgets devem ser criados e atualizados usando a conta **Sysadmin** (via `tb_sync.py`) para ficarem disponíveis globalmente a todos os locatários (System Widgets).
- **Testes Visuais e Funcionais (Tenant Admin):** Como o Sysadmin não visualiza sensores nem dashboards de locatários, todos os testes visuais e funcionais no navegador devem ser feitos logando com a conta **Tenant Admin** (`TB_TENANT_USER`).

## 3. Regras Técnicas
- **Ciclo de Vida Oficial:** Utilizar sempre os hooks oficiais do ThingsBoard (`onInit`, `onDataUpdated`, `onResize`, `onDestroy`).
- **Gerenciamento de Memória:** Limpar todas as subscriptions, timers e listeners no `onDestroy`.
- **Serviços Internos:** Usar os serviços internos disponíveis via `self.ctx` (`attributeService`, `entityService`, `deviceService`, `assetService`, `http`).
- **Estados de Interface:** Tratar explicitamente os estados de **loading**, **vazio** e **erro** em todos os widgets.
- **Isolamento de CSS:** Isolar todo o CSS dentro de uma classe raiz única por widget no padrão `.telix-w-[nome]`.

## 4. Design System Obrigatório
O portal Telix já possui topo e menu lateral em azul vibrante. O interior dos widgets deve ser **sóbrio e técnico**:
- **Cores de Superfície e Bordas:**
  - Fundo da área do widget: `#F8FAFC`
  - Cards: `#FFFFFF`
  - Bordas: `1px solid #E2E8F0` (sem sombras pesadas)
  - Raio de borda: `border-radius: 8px`
- **Tipografia:**
  - Fonte principal: `sans-serif`
  - Títulos e números: Slate escuro (`#0F172A`)
  - Textos secundários: `#475569`
  - Chaves técnicas (keys, IDs, códigos): fonte monoespaçada (`monospace`)
- **Cor de Destaque (Azul Primário):**
  - Usar `#0077C8` apenas para botões principais, abas ativas e estados de foco.
- **Indicadores de Status:**
  - Apresentar status sempre em **badges/pills suaves** nas variações semânticas: verde, vermelho, âmbar e cinza.

## 5. Organização de Pastas por Pacote/Domínio
A pasta `widgets/` deve ser organizada por **pacotes (domínios)** em vez de manter widgets soltos na raiz:
- Padrão obrigatório: `widgets/<dominio>/<nome-do-widget>/`
- Todo novo widget deve ser criado dentro de um grupo existente (ex.: `telix-data-suite/`, `operacao-campo/`) ou de um novo grupo semântico em kebab-case.
- Ao baixar widgets via CLI, usar `--group <dominio>` no `scripts/tb_pull.py`.
- Ao sincronizar via `scripts/tb_sync.py`, informar o caminho aninhado completo (ex.: `widgets/telix-data-suite/data-importer`).

## 6. Widgets de Referência (Padrão Ouro)
Os 4 widgets abaixo (baixados diretamente do `demo.telix.com.br`) constituem a **base obrigatória de arquitetura, UI/UX, estrutura de `descriptor.json` (ThingsBoard v4.3.0) e chamadas à REST API** para todos os próximos widgets criados neste estúdio:
- `widgets/telix-data-suite/data-cleaner` (**Telix Data Cleaner**) — limpeza/auditoria de telemetria, ícones vetoriais SVG inline (zero emojis), KPIs, tabela expansível e barra de progresso.
- `widgets/telix-data-suite/data-importer` (**Telix Data Importer**) — importação de séries históricas, validações em lote e feedback detalhado de processamento.
- `widgets/telix-data-suite/data-replay` (**Telix Data Replay**) — reprocessamento/replay de dados e controle de execução assíncrona.
- `widgets/operacao-campo/manual-data` (**Telix Manual Data**) — entrada manual de leituras geotécnicas, variáveis CSS escopadas na raiz, histórico com sparkline, fila de envio e notificações toast.


## 5. Organização de Pastas por Pacote/Domínio
A pasta `widgets/` deve ser organizada por **pacotes (domínios)** em vez de manter widgets soltos na raiz:
- Padrão obrigatório: `widgets/<dominio>/<nome-do-widget>/`
- Todo novo widget deve ser criado dentro de um grupo existente (ex.: `telix-data-suite/`, `operacao-campo/`) ou de um novo grupo semântico em kebab-case.
- Ao baixar widgets via CLI, usar `--group <dominio>` no `scripts/tb_pull.py`.
- Ao sincronizar via `scripts/tb_sync.py`, informar o caminho aninhado completo (ex.: `widgets/telix-data-suite/data-importer`).

## 6. Widgets de Referência (Padrão Ouro)
Os 4 widgets abaixo (baixados diretamente do `demo.telix.com.br`) constituem a **base obrigatória de arquitetura, UI/UX, estrutura de `descriptor.json` (ThingsBoard v4.3.0) e chamadas à REST API** para todos os próximos widgets criados neste estúdio:
- `widgets/telix-data-suite/data-cleaner` (**Telix Data Cleaner**) — limpeza/auditoria de telemetria, ícones vetoriais SVG inline (zero emojis), KPIs, tabela expansível e barra de progresso.
- `widgets/telix-data-suite/data-importer` (**Telix Data Importer**) — importação de séries históricas, validações em lote e feedback detalhado de processamento.
- `widgets/telix-data-suite/data-replay` (**Telix Data Replay**) — reprocessamento/replay de dados e controle de execução assíncrona.
- `widgets/operacao-campo/manual-data` (**Telix Manual Data**) — entrada manual de leituras geotécnicas, variáveis CSS escopadas na raiz, histórico com sparkline, fila de envio e notificações toast.

