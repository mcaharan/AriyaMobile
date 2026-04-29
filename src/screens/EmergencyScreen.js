import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, FlatList, StyleSheet, ActivityIndicator,
  Image, TouchableOpacity, Linking, RefreshControl,
} from 'react-native';
import api, { BASE_URL } from '../api/client';

export default function EmergencyScreen({ route }) {
  const { child } = route.params;
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const { data: res } = await api.get(`/children/${child.id}/emergency`);
      setData(res);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [child.id]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const resolveUrl = (path) => {
    if (!path) return null;
    if (path.startsWith('http')) return path;
    return `${BASE_URL}/storage/${path}`;
  };

  const handleItemPress = (item) => {
    if (item.content_type === 'link' && item.content_value) {
      Linking.openURL(item.content_value);
    }
  };

  if (loading) {
    return <View style={styles.center}><ActivityIndicator size="large" color="#dc2626" /></View>;
  }

  return (
    <View style={styles.container}>
      {data?.header_image && (
        <Image source={{ uri: resolveUrl(data.header_image) }} style={styles.headerImage} />
      )}
      <Text style={styles.title}>{data?.child?.emergency_title || 'Emergency'}</Text>
      <FlatList
        data={data?.emergency_items ?? []}
        keyExtractor={(item) => String(item.id)}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchData(); }} />}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => handleItemPress(item)}
            activeOpacity={item.content_type === 'link' ? 0.7 : 1}
          >
            {(item.icon_path || item.image) && (
              <Image
                source={{ uri: resolveUrl(item.icon_path || item.image) }}
                style={styles.icon}
              />
            )}
            <View style={styles.info}>
              <Text style={styles.itemTitle}>{item.title}</Text>
              {item.content ? <Text style={styles.itemContent}>{item.content}</Text> : null}
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No emergency items.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff5f5' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  headerImage: { width: '100%', height: 160, resizeMode: 'cover' },
  title: { fontSize: 20, fontWeight: '700', color: '#dc2626', padding: 16, paddingBottom: 4 },
  list: { padding: 12 },
  card: {
    backgroundColor: '#fff', borderRadius: 12, padding: 14, marginBottom: 10,
    flexDirection: 'row', alignItems: 'center',
    borderLeftWidth: 4, borderLeftColor: '#dc2626',
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 6, elevation: 2,
  },
  icon: { width: 44, height: 44, borderRadius: 8, marginRight: 12 },
  info: { flex: 1 },
  itemTitle: { fontSize: 15, fontWeight: '600', color: '#1a1a2e' },
  itemContent: { fontSize: 13, color: '#555', marginTop: 3 },
  empty: { textAlign: 'center', color: '#999', marginTop: 60 },
});
