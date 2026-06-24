import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal } from 'react-native';
import { COUNTDOWN_SECONDS } from '../constants/thresholds';

/**
 * Componente modal de alerta crítico exibido quando uma queda é detectada.
 * Inclui uma contagem regressiva antes que a notificação seja enviada.
 */
export default function FallAlert({ visible, onCancel, eventData }) {
  const [timeLeft, setTimeLeft] = useState(COUNTDOWN_SECONDS);
  
  // Efeito de contagem regressiva
  useEffect(() => {
    let timer;
    if (visible && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (!visible) {
      // Resetar timer quando o modal for fechado
      setTimeLeft(COUNTDOWN_SECONDS);
    }
    
    return () => clearInterval(timer);
  }, [visible, timeLeft]);

  // Se o tempo acabar, poderia disparar outras lógicas como envio de SMS (não implementado neste escopo)

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onCancel}
    >
      <View style={styles.centeredView}>
        <View style={styles.modalView}>
          <Text style={styles.alertIcon}>⚠️</Text>
          <Text style={styles.modalText}>QUEDA DETECTADA!</Text>
          
          <Text style={styles.timerText}>
            Alarme total em: {timeLeft}s
          </Text>
          
          {eventData && (
            <View style={styles.detailsContainer}>
              <Text style={styles.detailsText}>
                Impacto: {eventData.peakImpact?.toFixed(2)}g
              </Text>
              <Text style={styles.detailsText}>
                Confiança: {eventData.confidence}%
              </Text>
            </View>
          )}

          <TouchableOpacity
            style={[styles.button, styles.buttonCancel]}
            onPress={onCancel}
          >
            <Text style={styles.buttonText}>ESTOU BEM (CANCELAR)</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.buttonHelp]}
            onPress={() => {
              // Aqui poderia implementar chamada de emergência
              alert("Iniciando contato de emergência...");
            }}
          >
            <Text style={styles.buttonText}>PRECISO DE AJUDA</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  centeredView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
  },
  modalView: {
    width: '85%',
    backgroundColor: '#330000',
    borderRadius: 20,
    padding: 30,
    alignItems: 'center',
    shadowColor: '#ff0000',
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 0.8,
    shadowRadius: 20,
    elevation: 10,
    borderWidth: 2,
    borderColor: '#ff0000',
  },
  alertIcon: {
    fontSize: 60,
    marginBottom: 10,
  },
  modalText: {
    marginBottom: 15,
    textAlign: 'center',
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  timerText: {
    color: '#ffaaaa',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  detailsContainer: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: 10,
    borderRadius: 10,
    width: '100%',
    marginBottom: 25,
  },
  detailsText: {
    color: '#aaa',
    fontSize: 14,
    textAlign: 'center',
  },
  button: {
    borderRadius: 10,
    padding: 15,
    elevation: 2,
    width: '100%',
    marginBottom: 15,
  },
  buttonCancel: {
    backgroundColor: '#00aa00',
  },
  buttonHelp: {
    backgroundColor: '#ff0000',
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center',
    fontSize: 16,
  },
});
