import { useState, useEffect, useCallback } from 'react';
import { Accelerometer, Gyroscope } from 'expo-sensors';
import { FallDetector, FALL_STATES } from '../utils/fallAlgorithm';
import { SENSOR_UPDATE_INTERVAL } from '../constants/thresholds';

/**
 * Hook customizado que gerencia a lógica de detecção de queda.
 * Responsável por:
 * 1. Inscrever-se nos sensores (Acelerômetro e Giroscópio)
 * 2. Processar os dados em tempo real usando a máquina de estados (FallDetector)
 * 3. Expor os dados atuais, estado e função de controle (iniciar/parar/resetar)
 * 
 * @param {Function} onFallDetected - Callback chamado quando uma queda é confirmada
 */
export function useFallDetection(onFallDetected) {
  // Instância do algoritmo
  const [detector] = useState(() => new FallDetector());
  
  // Status de monitoramento
  const [isActive, setIsActive] = useState(false);
  
  // Dados brutos atuais dos sensores (para visualização)
  const [sensorData, setSensorData] = useState({
    accel: { x: 0, y: 0, z: 0, magnitude: 0 },
    gyro: { x: 0, y: 0, z: 0, magnitude: 0 },
  });
  
  // Estado atual do algoritmo
  const [fallState, setFallState] = useState(FALL_STATES.MONITORING);
  
  // Referências para as assinaturas dos sensores
  const [accelSubscription, setAccelSubscription] = useState(null);
  const [gyroSubscription, setGyroSubscription] = useState(null);

  /**
   * Atualiza os dados do giroscópio.
   * Não processa o algoritmo, pois o giroscópio é apenas auxiliar.
   */
  const handleGyroData = useCallback((data) => {
    setSensorData(prev => ({
      ...prev,
      gyro: { ...data }
    }));
  }, []);

  /**
   * Processa os dados do acelerômetro, atualiza o estado e 
   * alimenta o algoritmo de detecção de queda.
   */
  const handleAccelData = useCallback((accel) => {
    setSensorData(prev => {
      // Usar os dados mais recentes do giroscópio para a análise
      const gyro = prev.gyro;
      
      // Processar dados no algoritmo
      const result = detector.processReading(accel, gyro);
      
      // Atualizar estado visível se houver mudança
      if (result.state !== fallState) {
        setFallState(result.state);
      }
      
      // Disparar evento se queda foi recém-confirmada
      if (result.fallDetected && fallState !== FALL_STATES.FALL_CONFIRMED) {
        if (onFallDetected) {
          onFallDetected(result.eventData);
        }
      }

      // Retornar novo estado do sensor para atualização da UI
      return {
        accel: { ...accel, magnitude: result.magnitude },
        gyro: { ...gyro, magnitude: result.gyroMagnitude }
      };
    });
  }, [detector, fallState, onFallDetected]);

  /**
   * Inicia o monitoramento dos sensores.
   */
  const startMonitoring = useCallback(() => {
    // Configurar intervalo de atualização
    Accelerometer.setUpdateInterval(SENSOR_UPDATE_INTERVAL);
    Gyroscope.setUpdateInterval(SENSOR_UPDATE_INTERVAL);

    // Inscrever-se nos sensores
    setGyroSubscription(Gyroscope.addListener(handleGyroData));
    setAccelSubscription(Accelerometer.addListener(handleAccelData));
    
    detector.reset();
    setFallState(FALL_STATES.MONITORING);
    setIsActive(true);
  }, [handleAccelData, handleGyroData, detector]);

  /**
   * Para o monitoramento dos sensores e limpa assinaturas.
   */
  const stopMonitoring = useCallback(() => {
    if (accelSubscription) accelSubscription.remove();
    if (gyroSubscription) gyroSubscription.remove();
    
    setAccelSubscription(null);
    setGyroSubscription(null);
    setIsActive(false);
    
    detector.reset();
    setFallState(FALL_STATES.MONITORING);
  }, [accelSubscription, gyroSubscription, detector]);

  /**
   * Cancela um alerta de queda ativo, retornando ao monitoramento normal.
   */
  const cancelAlert = useCallback(() => {
    detector.reset();
    setFallState(FALL_STATES.MONITORING);
  }, [detector]);

  // Limpeza na desmontagem do componente
  useEffect(() => {
    return () => {
      if (accelSubscription) accelSubscription.remove();
      if (gyroSubscription) gyroSubscription.remove();
    };
  }, [accelSubscription, gyroSubscription]);

  return {
    isActive,
    sensorData,
    fallState,
    startMonitoring,
    stopMonitoring,
    cancelAlert,
  };
}
