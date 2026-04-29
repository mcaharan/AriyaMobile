import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, FlatList, StyleSheet, ActivityIndicator,
  TouchableOpacity, RefreshControl, Alert,
} from 'react-native';
import api from '../api/client';

export default function MedicationScreen({ route }) {
  const { child } = route.params;
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [confirming, setConfirming] = useState({});

  const fetchData = useCallback(async () => {
    try {
      const { data: res } = await api.get(`/children/${child.id}/medication`);
      setData(res);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [child.id]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleConfirm = async (slot) => {
    setConfirming((prev) => ({ ...prev, [slot.id]: true }));
    try {
      const { data: res } = await api.post(`/children/${child.id}/medication/${slot.id}/confirm`);
      const msg = res.confirmed ? 'Medication marked as given.' : 'Confirmation removed.';
      Alert.alert('Done', msg);
      fetchData();
    } catch {
      Alert.alert('Error', 'Could not confirm. Please try again.');
    } finally {
      setConfirming((prev) => ({ ...prev, [slot.id]: false }));
    }
  };

  if (loading) {
    return <View style={styles.center}><ActivityIndicator size="large" color="#16a34a" /></View>;
  }

  const slots = data?.slots ?? [];

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Medication</Text>
      <FlatList
        data={slots}
        keyExtractor={(item) => String(item.id)}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchData(); }} />}
        contentContainerStyle={styles.list}
        renderItem={({ item: slot }) => {
          const confirmed = slot.confirmations?.length > 0;
          return (
            <View style={[styles.card, confirmed && styles.cardConfirmed]}>
              <View style={styles.slotHeader}>
                <View>
                  <Text style={styles.slotLabel}>{slot.label}</Text>
                  {slot.time ? <Text style={styles.slotTime}>{slot.time}</Text> : null}
                </View>
                <TouchableOpacity
                  style={[styles.confirmBtn, confirmed && styles.confirmBtnDone]}
                  onPress={() => handleConfirm(slot)}
                  disabled={!!confirming[slot.id]}
                >
                  <Text style={styles.confirmBtnText}>
                    {confirmed ? 'Given ✓' : 'Confirm'}
                  </Text>
                </TouchableOpacity>
              </View>

              {slot.items?.map((med) => (
                <View key={med.id} style={styles.medRow}>
                  <Text style={styles.medName}>{med.name}</Text>
                  {med.dose ? <Text style={styles.medDose}>{med.dose}</Text> : null}
                </View>
              ))}
            </View>
          );
        }}
        ListEmptyComponent={<Text style={styles.empty}>No medication slots.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0fdf4' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 20, fontWeight: '700', color: '#16a34a', padding: 16, paddingBottom: 4 },
  list: { padding: 12 },
  card: {
    backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 12,
    borderLeftWidth: 4, borderLeftColor: '#16a34a',
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 6, elevation: 2,
  },
  cardConfirmed: { borderLeftColor: '#86efac', backgroundColor: '#f0fdf4' },
  slotHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  slotLabel: { fontSize: 16, fontWeight: '700', color: '#1a1a2e' },
  slotTime: { fontSize: 12, color: '#666', marginTop: 2 },
  confirmBtn: {
    backgroundColor: '#16a34a', borderRadius: 8, paddingVertical: 7, paddingHorizontal: 14,
  },
  confirmBtnDone: { backgroundColor: '#86efac' },
  confirmBtnText: { color: '#fff', fontWeight: '600', fontSize: 13 },
  medRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 5, borderTopWidth: 1, borderTopColor: '#f0f0f0' },
  medName: { fontSize: 14, color: '#333', fontWeight: '500' },
  medDose: { fontSize: 13, color: '#666' },
  empty: { textAlign: 'center', color: '#999', marginTop: 60 },
});
