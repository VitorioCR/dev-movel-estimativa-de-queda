import { useState, useEffect, useCallback, useRef } from 'react';
import { Vibration } from 'react-native';
import { Audio } from 'expo-av';
import * as Haptics from 'expo-haptics';
import { VIBRATION_PATTERN } from '../constants/thresholds';

/**
 * Hook customizado para gerenciar os alertas sonoros, 
 * vibratórios e táteis do sistema.
 */
export function useAlarm() {
  const [isAlarmActive, setIsAlarmActive] = useState(false);
  const soundRef = useRef(null);

  /**
   * Toca um som de aviso curto (não é o alarme principal).
   * Útil para notificações ou feedback do sistema.
   */
  const playWarningBeep = async () => {
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      // Aqui poderíamos carregar um som curto, se tivéssemos o asset
    } catch (e) {
      console.warn('Erro ao tocar beep:', e);
    }
  };

  /**
   * Inicia o alarme completo de emergência.
   * Aciona vibração contínua e som alto em loop.
   */
  const triggerAlarm = useCallback(async () => {
    if (isAlarmActive) return;
    
    setIsAlarmActive(true);
    
    try {
      // 1. Iniciar padrão de vibração em loop
      Vibration.vibrate(VIBRATION_PATTERN, true);
      
      // 2. Tocar som de alarme (se tivéssemos um asset mp3, aqui é onde carregaríamos)
      // Como não temos assets, vamos simular com haptics pesados
      const hapticLoop = setInterval(() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      }, 500);
      
      // Salvar a referência do loop haptico para podermos cancelá-lo
      soundRef.current = hapticLoop;

      // Código para usar áudio real (comentado para evitar erro por falta do arquivo):
      /*
      const { sound } = await Audio.Sound.createAsync(
        require('../../assets/alarm.mp3'),
        { isLooping: true, volume: 1.0 }
      );
      soundRef.current = sound;
      await sound.playAsync();
      */

    } catch (error) {
      console.error('Erro ao acionar alarme:', error);
    }
  }, [isAlarmActive]);

  /**
   * Para imediatamente todos os alarmes sonoros e vibratórios.
   */
  const stopAlarm = useCallback(async () => {
    setIsAlarmActive(false);
    
    try {
      // Parar vibração
      Vibration.cancel();
      
      // Parar haptics ou áudio
      if (soundRef.current) {
        clearInterval(soundRef.current);
        // Se fosse áudio: await soundRef.current.unloadAsync();
        soundRef.current = null;
      }
      
      // Feedback de sucesso ao cancelar
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      
    } catch (error) {
      console.error('Erro ao parar alarme:', error);
    }
  }, []);

  // Garantir que o alarme pare se o componente for desmontado
  useEffect(() => {
    return () => {
      if (isAlarmActive) {
        stopAlarm();
      }
    };
  }, [isAlarmActive, stopAlarm]);

  return {
    isAlarmActive,
    triggerAlarm,
    stopAlarm,
    playWarningBeep
  };
}
