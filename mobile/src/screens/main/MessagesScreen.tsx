import React from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../services/auth';
import { messagesApi } from '../../services/api';
import { theme } from '../../theme';
import { formatDistanceToNow } from 'date-fns';
import type { Conversation } from '../../types';

export function MessagesScreen({ navigation }: any) {
  const { user } = useAuth();

  const { data: conversations, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['conversations', user?.id],
    queryFn: () => messagesApi.getConversations(user!.id),
    enabled: !!user,
  });

  const renderConversation = ({ item }: { item: Conversation }) => (
    <TouchableOpacity
      style={styles.conversationCard}
      onPress={() =>
        navigation.navigate('Chat', {
          listingId: item.listing_id,
          otherUserId: item.other_user_id,
          otherUserName: item.other_user_name,
          listingTitle: item.listing_title,
        })
      }
    >
      <View style={styles.avatarContainer}>
        <Ionicons name="person-circle" size={50} color={theme.colors.brand.teal} />
        {item.unread_count > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{item.unread_count}</Text>
          </View>
        )}
      </View>

      <View style={styles.conversationContent}>
        <View style={styles.conversationHeader}>
          <Text style={styles.userName} numberOfLines={1}>
            {item.other_user_name}
          </Text>
          <Text style={styles.time}>
            {formatDistanceToNow(new Date(item.last_message_at), { addSuffix: true })}
          </Text>
        </View>

        <Text style={styles.listingTitle} numberOfLines={1}>
          {item.listing_title}
        </Text>

        <Text
          style={[
            styles.lastMessage,
            item.unread_count > 0 && styles.lastMessageUnread,
          ]}
          numberOfLines={1}
        >
          {item.last_message}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Messages</Text>
      </View>

      <FlatList
        data={conversations}
        renderItem={renderConversation}
        keyExtractor={(item) => `${item.listing_id}-${item.other_user_id}`}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={refetch}
            tintColor={theme.colors.brand.gold}
          />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons
              name="chatbubbles-outline"
              size={64}
              color={theme.colors.gray[300]}
            />
            <Text style={styles.emptyText}>
              {isLoading ? 'Loading messages...' : 'No conversations yet'}
            </Text>
            <Text style={styles.emptySubtext}>
              Start a conversation by messaging sellers
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.secondary,
  },
  header: {
    backgroundColor: theme.colors.brand.navy,
    padding: theme.spacing.lg,
    paddingTop: theme.spacing.xl,
  },
  headerTitle: {
    fontSize: theme.fontSize['2xl'],
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.white,
  },
  list: {
    flexGrow: 1,
  },
  conversationCard: {
    flexDirection: 'row',
    padding: theme.spacing.md,
    backgroundColor: theme.colors.white,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.light,
  },
  avatarContainer: {
    position: 'relative',
    marginRight: theme.spacing.md,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: theme.colors.error,
    borderRadius: theme.borderRadius.full,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: theme.colors.white,
    fontSize: 12,
    fontWeight: theme.fontWeight.bold,
  },
  conversationContent: {
    flex: 1,
  },
  conversationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.xs,
  },
  userName: {
    flex: 1,
    fontSize: theme.fontSize.base,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.text.primary,
  },
  time: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.text.tertiary,
    marginLeft: theme.spacing.sm,
  },
  listingTitle: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.brand.teal,
    marginBottom: theme.spacing.xs,
  },
  lastMessage: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.text.secondary,
  },
  lastMessageUnread: {
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.text.primary,
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.xl,
  },
  emptyText: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.text.primary,
    marginTop: theme.spacing.md,
  },
  emptySubtext: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.text.secondary,
    marginTop: theme.spacing.xs,
    textAlign: 'center',
  },
});
