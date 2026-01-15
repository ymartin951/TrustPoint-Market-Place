import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { theme } from '../../theme';

export function ChatScreen({ route }: any) {
  const { listingId, otherUserName } = route.params;

  return (
    <View style={styles.container}>
      <Text style={styles.text}>Chat Screen - TODO</Text>
      <Text style={styles.subtext}>Chat with: {otherUserName}</Text>
      <Text style={styles.subtext}>Listing: {listingId}</Text>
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
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text.primary,
  },
  subtext: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.text.secondary,
    marginTop: theme.spacing.sm,
  },
});
