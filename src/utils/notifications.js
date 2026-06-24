/**
 * notifications.js
 * 
 * Módulo de configuração e gerenciamento de notificações locais
 * usando expo-notifications. Responsável por:
 * - Solicitar permissão de notificação ao usuário
 * - Configurar handler de notificação em foreground
 * - Enviar notificações locais de alerta de queda
 */

import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

/**
 * Configura o handler de notificações para que notificações sejam
 * exibidas mesmo quando o app está em foreground (primeiro plano).
 * Sem esta configuração, notificações no iOS são silenciosamente
 * ignoradas quando o app está aberto.
 */
export function setupNotificationHandler() {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,    // Exibir alerta visual
      shouldPlaySound: true,    // Reproduzir som
      shouldSetBadge: true,     // Atualizar badge no ícone
    }),
  });
}

/**
 * Solicita permissão para enviar notificações ao usuário.
 * No Android, cria um canal de notificação com alta prioridade
 * para garantir que as notificações de queda sejam visíveis.
 * 
 * @returns {boolean} true se a permissão foi concedida
 */
export async function requestNotificationPermissions() {
  // Verificar permissão existente
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  // Solicitar permissão se ainda não foi concedida
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  // Configurar canal de notificação no Android (obrigatório no Android 8+)
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('fall-detection', {
      name: 'Detecção de Queda',
      description: 'Notificações de alerta quando uma queda é detectada',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 500, 250, 500],
      lightColor: '#FF0000',
      sound: 'default',
      enableVibrate: true,
      enableLights: true,
    });
  }

  return finalStatus === 'granted';
}

/**
 * Envia uma notificação local imediata de alerta de queda.
 * Esta notificação é disparada quando o algoritmo confirma uma queda.
 * 
 * @param {Object} eventData - Dados do evento de queda
 * @param {number} eventData.peakImpact - Magnitude do pico de impacto
 * @param {number} eventData.confidence - Nível de confiança (0-100%)
 * @param {string} eventData.timestamp - Timestamp ISO do evento
 */
export async function sendFallNotification(eventData) {
  const confidence = eventData?.confidence || 0;
  const peakImpact = eventData?.peakImpact?.toFixed(1) || 'N/A';
  const time = eventData?.timestamp 
    ? new Date(eventData.timestamp).toLocaleTimeString('pt-BR')
    : new Date().toLocaleTimeString('pt-BR');

  await Notifications.scheduleNotificationAsync({
    content: {
      title: '⚠️ QUEDA DETECTADA!',
      body: `Uma possível queda foi detectada às ${time}.\n` +
            `Impacto: ${peakImpact}g | Confiança: ${confidence}%`,
      data: { type: 'fall_alert', eventData },
      sound: 'default',
      priority: Notifications.AndroidNotificationPriority.MAX,
      ...(Platform.OS === 'android' && { channelId: 'fall-detection' }),
    },
    trigger: null, // Envia imediatamente
  });
}

/**
 * Envia uma notificação de que o alarme de queda foi cancelado
 * pelo usuário (botão "Estou Bem").
 */
export async function sendCancelledNotification() {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: '✅ Alerta Cancelado',
      body: 'O alerta de queda foi cancelado. Monitoramento continua ativo.',
      sound: null,
      ...(Platform.OS === 'android' && { channelId: 'fall-detection' }),
    },
    trigger: null,
  });
}
