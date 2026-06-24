/**
 * thresholds.js
 * 
 * Constantes configuráveis para o algoritmo de detecção de queda.
 * Estes valores podem ser ajustados para calibrar a sensibilidade
 * do sistema de detecção.
 * 
 * A magnitude da aceleração é medida em "g" (gravidade terrestre ≈ 9.81 m/s²).
 * O Expo retorna os valores do acelerômetro já em unidades de g,
 * onde 1g ≈ 9.81 m/s². Em repouso, a magnitude total é ~1g.
 */

// ============================================================
// LIMIARES DO ACELERÔMETRO (em g)
// ============================================================

/** 
 * Limiar de queda livre. 
 * Quando a magnitude total cai abaixo deste valor, indica que o 
 * dispositivo (e possivelmente o usuário) está em queda livre.
 * Em queda livre perfeita, a magnitude seria 0g.
 */
export const FREEFALL_THRESHOLD = 0.4;

/**
 * Limiar de impacto.
 * Quando a magnitude excede este valor após uma queda livre,
 * indica que houve um impacto (colisão com o chão).
 */
export const IMPACT_THRESHOLD = 2.5;

/**
 * Limiar de inatividade pós-impacto.
 * Após o impacto, se a magnitude permanece próxima de 1g (repouso)
 * com variação menor que este valor, indica que o dispositivo
 * está parado (possível inconsciência ou incapacidade de se mover).
 */
export const INACTIVITY_THRESHOLD = 0.3;

// ============================================================
// LIMIARES DO GIROSCÓPIO (em rad/s)
// ============================================================

/**
 * Limiar de rotação brusca do giroscópio.
 * Rotação acima deste valor (em rad/s) durante um evento de queda
 * aumenta a confiança na detecção. Uma queda típica envolve
 * rotação significativa do corpo/dispositivo.
 * 150°/s ≈ 2.62 rad/s
 */
export const GYRO_THRESHOLD = 2.6;

// ============================================================
// JANELAS DE TEMPO (em milissegundos)
// ============================================================

/**
 * Duração mínima da queda livre para ser considerada válida.
 * Filtrar vibrações e movimentos rápidos que possam causar
 * falsas leituras de queda livre.
 */
export const FREEFALL_MIN_DURATION = 80;

/**
 * Janela de tempo após a queda livre para detectar o impacto.
 * O impacto deve ocorrer dentro deste período após a queda livre
 * para ser considerado parte do mesmo evento.
 */
export const IMPACT_WINDOW = 1000;

/**
 * Duração mínima de inatividade após o impacto para confirmar a queda.
 * Se o usuário permanece imóvel por este período, a queda é confirmada.
 */
export const INACTIVITY_WINDOW = 500;

/**
 * Intervalo de atualização dos sensores (em ms).
 * Quanto menor o intervalo, maior a precisão, mas também
 * maior o consumo de bateria e processamento.
 * 50ms = 20 leituras/segundo.
 */
export const SENSOR_UPDATE_INTERVAL = 50;

// ============================================================
// CONFIGURAÇÕES DO ALARME
// ============================================================

/**
 * Tempo de contagem regressiva (em segundos) após a detecção de queda.
 * O usuário tem este tempo para pressionar "Estou Bem" antes que
 * o alarme completo seja ativado.
 */
export const COUNTDOWN_SECONDS = 30;

/**
 * Padrão de vibração para o alarme (em ms).
 * Formato: [pausa, vibração, pausa, vibração, ...]
 */
export const VIBRATION_PATTERN = [0, 800, 200, 800, 200, 800];

// ============================================================
// CONFIGURAÇÕES DE EXIBIÇÃO
// ============================================================

/**
 * Número máximo de eventos no histórico de quedas.
 */
export const MAX_HISTORY_ITEMS = 50;
