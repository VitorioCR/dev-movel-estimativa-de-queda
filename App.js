import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, SafeAreaView, StatusBar, TouchableOpacity } from 'react-native';

import { useFallDetection } from './src/hooks/useFallDetection';
import { useAlarm } from './src/hooks/useAlarm';
import { requestNotificationPermissions, sendFallNotification, sendCancelledNotification, setupNotificationHandler } from './src/utils/notifications';

import SensorDisplay from './src/components/SensorDisplay';
import FallAlert from './src/components/FallAlert';
import FallHistory from './src/components/FallHistory';
import StatusIndicator from './src/components/StatusIndicator';

// Configurar notificações em foreground
setupNotificationHandler();

export default function App() {
  const [history, setHistory] = useState([]);
  const [alertVisible, setAlertVisible] = useState(false);
  const [currentEventData, setCurrentEventData] = useState(null);

  // Hook para gerenciar o alarme (vibração, som)
  const { triggerAlarm, stopAlarm } = useAlarm();

  // Callback acionado pelo algoritmo quando uma queda é detectada
  const handleFallDetected = async (eventData) => {
    // 1. Mostrar o modal de alerta vermelho imediatamente
    setCurrentEventData(eventData);
    setAlertVisible(true);
    
    // 2. Iniciar alarme e vibração intensa
    triggerAlarm();
    
    // 3. Enviar notificação local (emergência)
    await sendFallNotification(eventData);
    
    // 4. Adicionar ao histórico
    setHistory(prev => [eventData, ...prev].slice(0, 50));
  };

  // Hook principal de monitoramento
  const { 
    isActive, 
    sensorData, 
    fallState, 
    startMonitoring, 
    stopMonitoring, 
    cancelAlert 
  } = useFallDetection(handleFallDetected);

  // Solicitar permissões ao iniciar
  useEffect(() => {
    requestNotificationPermissions();
  }, []);

  // Handler para quando o usuário diz "Estou Bem"
  const handleCancelAlert = async () => {
    setAlertVisible(false);
    stopAlarm();
    cancelAlert();
    await sendCancelledNotification();
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1a1a2e" />
      
      {/* Background simplificado sem a dependência do expo-linear-gradient instalada, usando View */}
      <View style={styles.background}>
        <Text style={styles.headerTitle}>FallSafe App</Text>
        <Text style={styles.headerSubtitle}>Monitoramento de Quedas</Text>
        
        <StatusIndicator isActive={isActive} />

        <SensorDisplay 
          sensorData={sensorData} 
          fallState={fallState} 
        />

        <TouchableOpacity 
          style={[styles.toggleButton, isActive ? styles.buttonStop : styles.buttonStart]}
          onPress={isActive ? stopMonitoring : startMonitoring}
        >
          <Text style={styles.buttonText}>
            {isActive ? 'PARAR MONITORAMENTO' : 'INICIAR MONITORAMENTO'}
          </Text>
        </TouchableOpacity>

        <FallHistory history={history} />
      </View>

      <FallAlert 
        visible={alertVisible} 
        eventData={currentEventData} 
        onCancel={handleCancelAlert} 
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
  background: {
    flex: 1,
    padding: 20,
    backgroundColor: '#1a1a2e', // Fundo escuro premium
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginTop: 10,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#888',
    textAlign: 'center',
    marginBottom: 20,
  },
  toggleButton: {
    padding: 18,
    borderRadius: 15,
    marginTop: 20,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
  buttonStart: {
    backgroundColor: '#0055ff', // Azul vibrante
  },
  buttonStop: {
    backgroundColor: '#ff3333', // Vermelho suave
  },
  buttonText: {
    color: '#fff',
    textAlign: 'center',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
});
