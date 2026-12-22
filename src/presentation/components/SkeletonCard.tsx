import React, {useEffect, useRef} from 'react';
import {Animated, StyleSheet, View} from 'react-native';
import {Colors} from '../theme/colors';

export const SkeletonCard: React.FC = () => {
  const opacity = useRef(new Animated.Value(0.45)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 650,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.45,
          duration: 650,
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return (
    <View style={styles.card}>
      <Animated.View style={[styles.thumb, {opacity}]} />
      <View style={styles.body}>
        <Animated.View style={[styles.bar, styles.titleBar, {opacity}]} />
        <Animated.View style={[styles.bar, styles.metaBar, {opacity}]} />
        <View style={styles.bottomRow}>
          <Animated.View style={[styles.bar, styles.priceBar, {opacity}]} />
          <Animated.View style={[styles.buttonBar, {opacity}]} />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'stretch',
    height: 113,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    borderRadius: 15,
    overflow: 'hidden',
  },
  thumb: {
    width: 120,
    height: 113,
    borderRadius: 15,
    backgroundColor: Colors.skeletonBase,
  },
  body: {
    flex: 1,
    paddingTop: 12,
    paddingBottom: 10,
    paddingLeft: 10,
    paddingRight: 12,
    justifyContent: 'space-between',
  },
  bar: {
    borderRadius: 6,
    backgroundColor: Colors.skeletonHighlight,
  },
  titleBar: {
    width: '68%',
    height: 16,
  },
  metaBar: {
    width: '45%',
    height: 12,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  priceBar: {
    width: '40%',
    height: 16,
  },
  buttonBar: {
    width: 100,
    height: 36,
    borderRadius: 15,
    backgroundColor: Colors.skeletonHighlight,
  },
});
