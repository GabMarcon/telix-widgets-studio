# Catálogo de Assets e Telemetrias Geotécnicas

> [!NOTE]
> **Base inicial em expansão:** este catálogo ainda não contém todos os tipos de instrumentos da Auro Tecnologia, mas estabelece o padrão oficial de nomenclatura, grandezas principais e regras de UX para os perfis abaixo e futuros acréscimos.

## 1. Mapa de Asset Profiles Iniciais

### `VW` — Piezômetro / Corda Vibrante (Automático · janela 24h)
- **Formatos de entrada comuns (`formato_dado_entrada`):** `MCA` (sem conversão), `Digit` ou `Corrente` (convertidos para metros).
- **Time Series principal:** `cota` (ou `cota_comp` quando o cliente possui barômetro configurado para compensação barométrica).
  - **Convenção de exibição:** ao apresentar `cota` ou `cota_comp` ao cliente final, usar sempre o rótulo amigável **`Cota NA`**.
- **Outras Time Series:** `nivel` (coluna d'água em metros acima do sensor), `temperatura` (proveniente de `dado2`), `dado1`, `dado2`.
- **Referências constantes (Atributos):** `cota_boca_poco`, `cota_sensor`, `cota_fundo`.
- **Regra de UX Geotécnica:** `cota` isolada diz pouco ao engenheiro; em gráficos e visões de detalhe, sempre contextualizar com `cota_fundo` e `cota_boca_poco`.

### `INA_Manual` — Indicador de Nível d'Água (Manual · janela 15 dias)
- **Lógica de exibição:** mesma base do `VW` (foco em `cota` + referências `cota_boca_poco` e `cota_fundo`).
- **Diferenças obrigatórias:** **não** possui `cota_sensor` e **não** utiliza compensação barométrica (`cota_comp`).

### `Tiltímetro` — Inclinômetro / Tiltímetro (Automático · janela 24h)
- **Formatos de entrada comuns (`formato_dado_entrada`):** `Graus` (sem conversão, onde `dado1` pode coincidir com `degrees`) ou `Digit` (convertido).
- **Time Series principal:** `degrees` (graus).
- **Time Series auxiliares:** `temperatura`, `dado1`.
- **Regra obrigatória:** **nunca** priorizar `temperatura` como leitura principal.

### `Crackmeter` — Medidor de Trincas / Fissurômetro (Automático · janela 24h)
- **Formato de entrada atual (`formato_dado_entrada`):** `Digit`.
- **Time Series principal:** `mm` (milímetros).
- **Time Series auxiliares:** `temperatura`, `dado1`.

## 2. Limites de Alerta (Atributos Opcionais em Qualquer Asset)
Nem todos os clientes utilizam limites configurados, mas quando ativos seguem estritamente esta nomenclatura em **Atributos**:

| Nível | Flag (`true` / `false`) | Valor Numérico |
| :--- | :--- | :--- |
| **Atenção** | `a_limite_atencao_flag` | `a_limite_atencao` |
| **Alerta** | `a_limite_alerta_flag` | `a_limite_alerta` |
| **Emergência** | `a_limite_emergencia_flag` | `a_limite_emergencia` |
