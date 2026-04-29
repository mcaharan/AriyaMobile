import React, { useEffect, useState } from 'react';
import {
  View, Text, FlatList, StyleSheet, ActivityIndicator,
  Image, TouchableOpacity,
} from 'react-native';
import api, { BASE_URL } from '../api/client';

export default function TeamTrainingDetailScreen({ route, navigation }) {
  const { child, teamItem } = route.params;
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/children/${child.id}/team-training/${teamItem.id}`)
      .then(({ data: res }) => setData(res))
      .finally(() => setLoading(false));
  }, [child.id, teamItem.id]);

  const resolveUrl = (path) => {
    if (!path) return null;
    if (path.startsWith('http')) return path;
    return `${BASE_URL}/storage/${path}`;
  };

  if (loading) {
    return <View style={styles.center}><ActivityIndicator size="large" color="#7c3aed" /></View>;
  }

  const subItems = data?.sub_items ?? [];

  return (
    <View style={styles.container}>
      {data?.team_item?.header_image && (
        <Image source={{ uri: resolveUrl(data.team_item.header_image) }} style={styles.headerImage} />
      )}
      <View style={styles.itemHeader}>
        {data?.team_item?.icon_path && (
          <Image source={{ uri: resolveUrl(data.team_item.icon_path) }} style={styles.itemIcon} />
        )}
        <Text style={styles.itemTitle}>{data?.team_item?.title}</Text>
      </View>

      {teamItem.content_type === 'quiz' && (
        <TouchableOpacity
          style={styles.quizBtn}
          onPress={() => navigation.navigate('TeamTrainingQuiz', { child, teamItem })}
        >
          <Text style={styles.quizBtnText}>Take Quiz</Text>
        </TouchableOpacity>
      )}

      {subItems.length > 0 && (
        <FlatList
          data={subItems}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              onPress={() => {
                if (item.content_type === 'quiz') {
                  navigation.navigate('TeamTrainingSubQuiz', { child, teamItem, subItem: item });
                }
              }}
            >
              {item.icon_path && (
                <Image source={{ uri: resolveUrl(item.icon_path) }} style={styles.icon} />
              )}
              <View style={styles.info}>
                <Text style={styles.subTitle}>{item.title}</Text>
                {item.content ? <Text style={styles.subContent} numberOfLines={2}>{item.content}</Text> : null}
              </View>
              {item.content_type === 'quiz' && <Text style={styles.quizTag}>Quiz</Text>}
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#faf5ff' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  headerImage: { width: '100%', height: 180, resizeMode: 'cover' },
  itemHeader: { flexDirection: 'row', alignItems: 'center', padding: 16 },
  itemIcon: { width: 48, height: 48, borderRadius: 10, marginRight: 12 },
  itemTitle: { fontSize: 20, fontWeight: '700', color: '#1a1a2e', flex: 1 },
  quizBtn: {
    backgroundColor: '#7c3aed', marginHorizontal: 16, borderRadius: 10,
    padding: 14, alignItems: 'center', marginBottom: 8,
  },
  quizBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  list: { padding: 12 },
  card: {
    backgroundColor: '#fff', borderRadius: 12, padding: 14, marginBottom: 10,
    flexDirection: 'row', alignItems: 'center',
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 6, elevation: 2,
  },
  icon: { width: 44, height: 44, borderRadius: 8, marginRight: 12 },
  info: { flex: 1 },
  subTitle: { fontSize: 15, fontWeight: '600', color: '#1a1a2e' },
  subContent: { fontSize: 13, color: '#555', marginTop: 3 },
  quizTag: {
    backgroundColor: '#ede9fe', color: '#7c3aed', fontSize: 11,
    fontWeight: '700', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6,
  },
});
