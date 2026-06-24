/**
 * fallAlgorithm.js
 * 
 * Algoritmo de detecção de queda baseado em máquina de estados.
 * 
 * O algoritmo monitora os dados do acelerômetro e giroscópio para
 * identificar padrões típicos de queda, que consistem em 3 fases:
 * 
 * 1. QUEDA LIVRE (Free Fall): A magnitude da aceleração cai abruptamente
 *    para valores próximos de 0g, indicando que o dispositivo está em
 *    queda livre.
 * 
 * 2. IMPACTO: Após a queda livre, a magnitude da aceleração apresenta
 *    um pico significativo (>2.5g), indicando colisão com uma superfície.
 * 
 * 3. INATIVIDADE: Após o impacto, o dispositivo permanece relativamente
 *    estável (próximo de 1g), indicando que está no chão.
 * 
 * O giroscópio é utilizado como sensor auxiliar: rotação brusca durante
 * o evento aumenta a confiança na detecção de queda.
 * 
 * Referência: Tomasrepcik.dev - Fall Detection Algorithm
 */

import {
  FREEFALL_THRESHOLD,
  IMPACT_THRESHOLD,
  INACTIVITY_THRESHOLD,
  GYRO_THRESHOLD,
  FREEFALL_MIN_DURATION,
  IMPACT_WINDOW,
  INACTIVITY_WINDOW,
} from '../constants/thresholds';

/**
 * Estados possíveis da máquina de estados de detecção de queda.
 */
export const FALL_STATES = {
  /** Estado normal de monitoramento */
  MONITORING: 'MONITORING',
  /** Queda livre detectada, aguardando impacto */
  FREEFALL: 'FREEFALL',
  /** Impacto detectado, aguardando confirmação por inatividade */
  IMPACT: 'IMPACT',
  /** Queda confirmada - alarme deve ser disparado */
  FALL_CONFIRMED: 'FALL_CONFIRMED',
};

/**
 * Calcula a magnitude (norma euclidiana) do vetor de aceleração.
 * Em repouso, o valor é aproximadamente 1g (gravidade).
 * 
 * @param {number} x - Componente X da aceleração (em g)
 * @param {number} y - Componente Y da aceleração (em g)
 * @param {number} z - Componente Z da aceleração (em g)
 * @returns {number} Magnitude total da aceleração em g
 */
export function calculateMagnitude(x, y, z) {
  return Math.sqrt(x * x + y * y + z * z);
}

/**
 * Calcula a magnitude da rotação do giroscópio.
 * 
 * @param {number} x - Rotação no eixo X (em rad/s)
 * @param {number} y - Rotação no eixo Y (em rad/s)
 * @param {number} z - Rotação no eixo Z (em rad/s)
 * @returns {number} Magnitude total da rotação em rad/s
 */
export function calculateGyroMagnitude(x, y, z) {
  return Math.sqrt(x * x + y * y + z * z);
}

/**
 * Classe que implementa a máquina de estados para detecção de queda.
 * Processa dados dos sensores em tempo real e identifica eventos de queda.
 */
export class FallDetector {
  constructor() {
    /** Estado atual da máquina de estados */
    this.state = FALL_STATES.MONITORING;
    
    /** Timestamp do início da queda livre */
    this.freefallStartTime = null;
    
    /** Timestamp do impacto detectado */
    this.impactTime = null;
    
    /** Timestamp do início da inatividade */
    this.inactivityStartTime = null;
    
    /** Flag: giroscópio detectou rotação brusca durante o evento */
    this.gyroConfirmed = false;
    
    /** Magnitude máxima do impacto (para log) */
    this.peakImpactMagnitude = 0;
    
    /** Dados do acelerômetro no momento do evento (para log) */
    this.eventAccelData = null;
    
    /** Dados do giroscópio no momento do evento (para log) */
    this.eventGyroData = null;
  }

  /**
   * Reseta a máquina de estados para o estado inicial.
   * Chamado após uma queda ser confirmada ou após timeout.
   */
  reset() {
    this.state = FALL_STATES.MONITORING;
    this.freefallStartTime = null;
    this.impactTime = null;
    this.inactivityStartTime = null;
    this.gyroConfirmed = false;
    this.peakImpactMagnitude = 0;
    this.eventAccelData = null;
    this.eventGyroData = null;
  }

  /**
   * Processa uma leitura dos sensores e atualiza o estado da máquina.
   * 
   * @param {Object} accelData - Dados do acelerômetro {x, y, z} em g
   * @param {Object} gyroData - Dados do giroscópio {x, y, z} em rad/s
   * @returns {Object} Resultado da análise:
   *   - state: Estado atual
   *   - fallDetected: boolean indicando se uma queda foi confirmada
   *   - magnitude: Magnitude atual da aceleração
   *   - gyroMagnitude: Magnitude atual da rotação
   *   - confidence: Nível de confiança (0-100%)
   *   - eventData: Dados do evento (quando queda é confirmada)
   */
  processReading(accelData, gyroData) {
    const now = Date.now();
    const magnitude = calculateMagnitude(accelData.x, accelData.y, accelData.z);
    const gyroMagnitude = calculateGyroMagnitude(gyroData.x, gyroData.y, gyroData.z);

    // Verificar se o giroscópio indica rotação brusca
    if (gyroMagnitude > GYRO_THRESHOLD) {
      this.gyroConfirmed = true;
      this.eventGyroData = { ...gyroData, magnitude: gyroMagnitude };
    }

    let fallDetected = false;
    let confidence = 0;

    switch (this.state) {
      // ============================================================
      // ESTADO: MONITORAMENTO
      // Aguardando início de queda livre
      // ============================================================
      case FALL_STATES.MONITORING:
        if (magnitude < FREEFALL_THRESHOLD) {
          this.state = FALL_STATES.FREEFALL;
          this.freefallStartTime = now;
          this.eventAccelData = { ...accelData, magnitude };
        }
        break;

      // ============================================================
      // ESTADO: QUEDA LIVRE
      // Queda livre detectada, aguardando impacto
      // ============================================================
      case FALL_STATES.FREEFALL:
        // Verificar se a queda livre durou tempo suficiente
        if (magnitude < FREEFALL_THRESHOLD) {
          // Ainda em queda livre - continuar monitorando
          const freefallDuration = now - this.freefallStartTime;
          
          // Verificar timeout (se passou muito tempo, provavelmente falso positivo)
          if (freefallDuration > IMPACT_WINDOW) {
            this.reset();
          }
        } else if (magnitude > IMPACT_THRESHOLD) {
          // Impacto detectado!
          const freefallDuration = now - this.freefallStartTime;
          
          if (freefallDuration >= FREEFALL_MIN_DURATION) {
            // Queda livre durou tempo suficiente - transição para IMPACT
            this.state = FALL_STATES.IMPACT;
            this.impactTime = now;
            this.peakImpactMagnitude = magnitude;
            this.eventAccelData = { ...accelData, magnitude };
          } else {
            // Queda livre muito curta - provavelmente vibração
            this.reset();
          }
        } else {
          // Magnitude voltou ao normal sem impacto significativo
          const elapsed = now - this.freefallStartTime;
          if (elapsed > IMPACT_WINDOW) {
            // Timeout - resetar
            this.reset();
          }
        }
        break;

      // ============================================================
      // ESTADO: IMPACTO
      // Impacto detectado, verificando inatividade pós-impacto
      // ============================================================
      case FALL_STATES.IMPACT:
        // Atualizar pico de impacto
        if (magnitude > this.peakImpactMagnitude) {
          this.peakImpactMagnitude = magnitude;
        }

        // Verificar se o dispositivo está relativamente parado (próximo de 1g)
        const deviationFromRest = Math.abs(magnitude - 1.0);
        
        if (deviationFromRest < INACTIVITY_THRESHOLD) {
          // Dispositivo está em repouso
          if (!this.inactivityStartTime) {
            this.inactivityStartTime = now;
          }
          
          const inactivityDuration = now - this.inactivityStartTime;
          
          if (inactivityDuration >= INACTIVITY_WINDOW) {
            // Inatividade confirmada - QUEDA DETECTADA!
            this.state = FALL_STATES.FALL_CONFIRMED;
            fallDetected = true;
          }
        } else {
          // Movimento detectado - resetar timer de inatividade
          this.inactivityStartTime = null;
          
          // Verificar timeout do impacto
          const elapsed = now - this.impactTime;
          if (elapsed > IMPACT_WINDOW * 2) {
            // Muito tempo se passou - provavelmente falso positivo
            this.reset();
          }
        }
        break;

      // ============================================================
      // ESTADO: QUEDA CONFIRMADA
      // Queda foi confirmada, aguardando reset manual
      // ============================================================
      case FALL_STATES.FALL_CONFIRMED:
        // Permanece neste estado até reset() ser chamado externamente
        fallDetected = true;
        break;
    }

    // Calcular nível de confiança baseado nos dados
    confidence = this._calculateConfidence(magnitude, gyroMagnitude);

    return {
      state: this.state,
      fallDetected,
      magnitude,
      gyroMagnitude,
      confidence,
      eventData: fallDetected ? {
        timestamp: new Date().toISOString(),
        accelData: this.eventAccelData,
        gyroData: this.eventGyroData,
        peakImpact: this.peakImpactMagnitude,
        gyroConfirmed: this.gyroConfirmed,
        confidence,
      } : null,
    };
  }

  /**
   * Calcula o nível de confiança da detecção de queda (0-100%).
   * Fatores considerados:
   * - Estado atual da máquina
   * - Confirmação pelo giroscópio
   * - Magnitude do impacto
   * 
   * @param {number} magnitude - Magnitude atual da aceleração
   * @param {number} gyroMagnitude - Magnitude atual da rotação
   * @returns {number} Nível de confiança (0-100)
   */
  _calculateConfidence(magnitude, gyroMagnitude) {
    let confidence = 0;

    switch (this.state) {
      case FALL_STATES.MONITORING:
        confidence = 0;
        break;
      case FALL_STATES.FREEFALL:
        confidence = 25;
        break;
      case FALL_STATES.IMPACT:
        confidence = 60;
        // Bônus por confirmação do giroscópio
        if (this.gyroConfirmed) {
          confidence += 15;
        }
        // Bônus por magnitude alta do impacto
        if (this.peakImpactMagnitude > IMPACT_THRESHOLD * 1.5) {
          confidence += 10;
        }
        break;
      case FALL_STATES.FALL_CONFIRMED:
        confidence = 85;
        // Bônus por confirmação do giroscópio
        if (this.gyroConfirmed) {
          confidence += 15;
        }
        break;
    }

    return Math.min(100, confidence);
  }
}
