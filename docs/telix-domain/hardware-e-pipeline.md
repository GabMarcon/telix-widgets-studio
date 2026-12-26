# Hardware Sirius e Pipeline de Dados (`DEVICE` → `ASSET`)

Referência oficial do comportamento de telemetria dos dataloggers **Sirius** e do roteamento/conversão pelas Rule Chains no portal **Telix** (ThingsBoard v4.3.0).

## 1. Datalogger Sirius (`DEVICE`)
- **Canais de leitura:** envia até **4 canais** com **2 leituras cada**:
  - Canal 1: `s1d1`, `s1d2`
  - Canal 2: `s2d1`, `s2d2`
  - Canal 3: `s3d1`, `s3d2`
  - Canal 4: `s4d1`, `s4d2`
- **Telemetrias de saúde e conectividade:**
  - `vbat` — tensão da bateria em Volts (`V`).
  - `lbat` — flag booleana oficial de bateria baixa.
  - `RSSI` — intensidade do sinal.
  - `SNR` — relação sinal-ruído.

## 2. Regras Oficiais de Bateria do Sirius
- **Fonte Externa (`vbat <= 0.1`):** valores `<= 0.1 V` (`0`, `-0`, negativos ou ruído residual de ADC próximo de zero) indicam alimentação por **Fonte Externa** (`externalPower: true`, `lowBattery: false`).
  - **Nunca** gerar alerta ou marcação de bateria baixa.
  - Exibir na interface como `"Fonte Ext."` em estilo neutro/azul discreto.
- **Flag Oficial (`lbat === true`):** prioridade máxima para indicar bateria baixa (disparada pela regra do Sirius quando `< 3.2 V`).
- **Fallback (quando `lbat` não estiver presente):** considerar bateria baixa quando `vbat > 0.1 && vbat < 3.2`.
- **Limite operacional crítico teórico:** `< 2.9 V`.

## 3. Fluxo na Rule Chain (`DEVICE` → `ASSET`)
1. **Roteamento por Relação de Saída:**
   - A ligação parte do `DEVICE` (**De**) para o `ASSET` (**Para**) usando o tipo de relação `sensor1`, `sensor2`, `sensor3` ou `sensor4` (`sensorX`).
2. **Normalização de Chaves ao trocar o originador para o `ASSET`:**
   - `s1d1`, `s2d1`, `s3d1`, `s4d1` → normalizados para `dado1`.
   - `s1d2`, `s2d2`, `s3d2`, `s4d2` → normalizados para `dado2`.
   - **Regra obrigatória:** `dado1` e `dado2` no `ASSET` são sempre **leituras brutas**, nunca a grandeza final de engenharia para o cliente.
3. **Conversão para Unidades de Engenharia (`formato_dado_entrada`):**
   - Todos os *Asset Profiles* possuem o atributo `formato_dado_entrada` (ex.: `MCA`, `Digit`, `Corrente`, `Graus`).
   - Esse atributo define qual fórmula de conversão a Rule Chain aplica sobre `dado1`/`dado2`, padronizando a saída final em unidades de engenharia (ex.: metros, graus, milímetros).
