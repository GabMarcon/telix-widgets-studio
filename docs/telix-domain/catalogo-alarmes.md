# Catálogo Oficial de Alarmes do Telix

Taxonomia oficial baseada no campo `Alarm type` das Rule Chains do portal **Telix**.

## 1. Regra Geral de Contabilização Executiva
Para contagem em **KPIs executivos, mapas e visões do cliente**, contabilizar **apenas os alarmes que enviam e-mail** (os 7 tipos executivos abaixo), respeitando estritamente o escopo de entidade:
- **Para `DEVICE` (Dataloggers Sirius):** valem apenas `Bateria baixa` e `Inatividade`.
- **Para `ASSET` (Instrumentos):** valem todos os alarmes executivos, **exceto** `Bateria baixa`.

### Alarmes Executivos (Enviam E-mail — Contabilizados)

| Categoria | Escopo | `Alarm type` exato |
| :--- | :--- | :--- |
| **Geotécnico** | `ASSET` | `ATENÇÃO` |
| **Geotécnico** | `ASSET` | `ALERTA` |
| **Geotécnico** | `ASSET` | `EMERGÊNCIA` |
| **Operacional / Telemetria** | `ASSET` | `Inatividade` |
| **Operacional / Telemetria** | `ASSET` | `Pacote sem dados` |
| **Operacional / Telemetria** | `ASSET` | `Anomalia no valor de temperatura` |
| **Operacional / Hardware** | `DEVICE` | `Inatividade` |
| **Operacional / Hardware** | `DEVICE` | `Bateria baixa` |

## 2. Alarmes de Sistema / Configuração (Ignorados na Contagem Executiva)
Os tipos abaixo **não enviam e-mail** e devem ser **ignorados por padrão** em KPIs executivos, mapas e contadores voltados ao cliente final:

- `[enable] Variável não encontrada`
- `[formato_dado_entrada] Variável não encontrada`
- `A leitura do barômetro não foi encontrado`
- `Barômetro não encontrado`
- `Parâmetros de cota não encontrados`
- `Leitura zero não encontrada`
- `Parâmetro de leitura zero não encontrados`
- `Série de comparação não encontrada`
- `Tipo de comparação não encontrado`
- `Lista de emails de inatividade não encontrada`
- `Erro ao enviar e-mail`
