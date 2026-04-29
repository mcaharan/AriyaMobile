import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  ActivityIndicator, Image,
} from 'react-native';
import api, { BASE_URL } from '../api/client';

const SECTION_COLORS = [
  '#4f46e5', '#7c3aed', '#db2777', '#dc2626',
  '#d97706', '#16a34a', '#0891b2', '#0284c7',
];

export default function ChildProfileScreen({ route, navigation }) {
  const { child } = route.params;
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/children/${child.id}`)
      .then(({ data }) => setProfile(data))
      .finally(() => setLoading(false));
  }, [child.id]);

  const imgUrl = (path) => {
    if (!path) return null;
    if (path.startsWith('http')) return path;
    return `${BASE_URL}/storage/${path}`;
  };

  if (loading) {
    return <View style={styles.center}><ActivityIndicator size="large" color="#4f46e5" /></View>;
  }

  const menuItems = profile?.menu_items ?? [];

  const defaultSections = [
    { key: 'emergency', label: 'Emergency', screen: 'Emergency' },
    { key: 'medication', label: 'Medication', screen: 'Medication' },
    { key: 'mandatory', label: 'Mandatory Tasks', screen: 'MandatoryTasks' },
    { key: 'team', label: 'Team Training', screen: 'TeamTraining' },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header */}
      <View style={styles.header}>
        {child.photo ? (
          <Image source={{ uri: imgUrl(child.photo) }} style={styles.avatar} />
        ) : (
          <View style={[styles.avatar, styles.avatarPlaceholder]}>
            <Text style={styles.avatarInitial}>{child.name[0]}</Text>
          </View>
        )}
        <Text style={styles.childName}>{child.name}</Text>
      </View>

      {/* Default navigation tiles */}
      <View style={styles.grid}>
        {defaultSections.map((section, idx) => (
          <TouchableOpacity
            key={section.key}
            style={[styles.tile, { backgroundColor: SECTION_COLORS[idx % SECTION_COLORS.length] }]}
            onPress={() => navigation.navigate(section.screen, { child })}
          >
            <Text style={styles.tileLabel}>{section.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f4f8' },
  content: { padding: 16 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { alignItems: 'center', marginBottom: 24, paddingTop: 8 },
  avatar: { width: 90, height: 90, borderRadius: 45, marginBottom: 12 },
  avatarPlaceholder: { backgroundColor: '#e0e7ff', justifyContent: 'center', alignItems: 'center' },
  avatarInitial: { fontSize: 36, fontWeight: '700', color: '#4f46e5' },
  childName: { fontSize: 24, fontWeight: '700', color: '#1a1a2e' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  tile: {
    width: '47%', borderRadius: 14, padding: 20, alignItems: 'center',
    justifyContent: 'center', minHeight: 90, marginBottom: 12,
    shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 6, elevation: 3,
  },
  tileLabel: { color: '#fff', fontSize: 14, fontWeight: '700', textAlign: 'center' },
});
