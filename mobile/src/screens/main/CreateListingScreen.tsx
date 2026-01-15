import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { theme } from '../../theme';

export function CreateListingScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>CreateListingScreen - TODO</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.white,
  },
  text: {
    fontSize: theme.fontSize.xl,
    color: theme.colors.text.primary,
  },
});
