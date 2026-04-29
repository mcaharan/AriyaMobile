import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, FlatList, StyleSheet, ActivityIndicator,
  Image, TouchableOpacity, RefreshControl,
} from 'react-native';
import api, { BASE_URL } from '../api/client';

export default function TeamTrainingScreen({ route, navigation }) {
  const { child } = route.params;
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const { data: res } = await api.get(`/children/${child.id}/team-training`);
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

  if (loading) {
    return <View style={styles.center}><ActivityIndicator size="large" color="#7c3aed" /></View>;
  }

  return (
    <View style={styles.container}>
      {data?.header_image && (
        <Image source={{ uri: resolveUrl(data.header_image) }} style={styles.headerImage} />
      )}
      <Text style={styles.title}>{data?.child?.team_title || 'Team Training'}</Text>
      <FlatList
        data={data?.team_items ?? []}
        keyExtractor={(item) => String(item.id)}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchData(); }} />}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate('TeamTrainingDetail', { child, teamItem: item })}
          >
            {item.icon_path && (
              <Image source={{ uri: resolveUrl(item.icon_path) }} style={styles.icon} />
            )}
            <View style={styles.info}>
              <Text style={styles.itemTitle}>{item.title}</Text>
              {item.content ? <Text style={styles.itemContent} numberOfLines={2}>{item.content}</Text> : null}
              {item.sub_items?.length > 0 && (
                <Text style={styles.subCount}>{item.sub_items.length} sub-items</Text>
              )}
            </View>
            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No training items.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#faf5ff' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  headerImage: { width: '100%', height: 160, resizeMode: 'cover' },
  title: { fontSize: 20, fontWeight: '700', color: '#7c3aed', padding: 16, paddingBottom: 4 },
  list: { padding: 12 },
  card: {
    backgroundColor: '#fff', borderRadius: 12, padding: 14, marginBottom: 10,
    flexDirection: 'row', alignItems: 'center',
    borderLeftWidth: 4, borderLeftColor: '#7c3aed',
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 6, elevation: 2,
  },
  icon: { width: 48, height: 48, borderRadius: 10, marginRight: 12 },
  info: { flex: 1 },
  itemTitle: { fontSize: 15, fontWeight: '600', color: '#1a1a2e' },
  itemContent: { fontSize: 13, color: '#555', marginTop: 3 },
  subCount: { fontSize: 12, color: '#7c3aed', marginTop: 4, fontWeight: '500' },
  arrow: { fontSize: 22, color: '#ccc', marginLeft: 8 },
  empty: { textAlign: 'center', color: '#999', marginTop: 60 },
});
