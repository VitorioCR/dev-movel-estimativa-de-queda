import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';

/**
 * Componente que exibe o status atual do monitoramento (Ativo/Inativo)
 * com uma animação pulsante quando ativo.
 */
export default function StatusIndicator({ isActive }) {
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    let animation;
    
    if (isActive) {
      // Iniciar animação pulsante
      animation = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.5,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      );
      animation.start();
    } else {
      // Parar animação e resetar valor
      pulseAnim.setValue(1);
    }

    return () => {
      if (animation) {
        animation.stop();
      }
    };
  }, [isActive, pulseAnim]);

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.indicator,
          {
            backgroundColor: isActive ? '#00ff00' : '#888888',
            transform: [{ scale: pulseAnim }],
            opacity: isActive ? 0.8 : 0.5,
          },
        ]}
      />
      <Text style={[
        styles.statusText,
        { color: isActive ? '#00ff00' : '#888888' }
      ]}>
        {isActive ? 'MONITORAMENTO ATIVO' : 'SISTEMA INATIVO'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  indicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 15,
  },
  statusText: {
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
});
