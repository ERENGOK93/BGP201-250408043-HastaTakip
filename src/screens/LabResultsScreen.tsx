import React, { useMemo, useState } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Card from '../components/Card';
import SectionTitle from '../components/SectionTitle';
import LabResultRow from '../components/LabResultRow';
import { colors, spacing, radius, shadow } from '../constants/theme';
import { patient } from '../data/patientData';
import LabPhotoPicker from '../components/LabPhotoPicker';
import type { LabItem } from '../types';

interface LabListItem extends LabItem {
  id: string;
  group: string;
}

export default function LabResultsScreen() {
  const { labResults, doctorComment, onlinePrescription } = patient;
  const [filter, setFilter] = useState<'all' | 'abnormal'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const allItems: LabListItem[] = useMemo(() => {
    const blood = labResults.bloodTest.items.map((item, idx) => ({
      ...item,
      id: `blood-${idx}`,
      group: 'Kan Tahlili',
    }));
    const urine = labResults.urineTest.items.map((item, idx) => ({
      ...item,
      id: `urine-${idx}`,
      group: 'İdrar Tahlili',
    }));
    return [...blood, ...urine];
  }, [labResults]);

  const abnormalCount = useMemo(
    () => allItems.filter((i) => i.status !== 'normal').length,
    [allItems]
  );

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allItems.filter((item) => {
      const matchesFilter = filter === 'all' || item.status !== 'normal';
      const matchesSearch =
        !q || item.name.toLowerCase().includes(q) || item.group.toLowerCase().includes(q);
      return matchesFilter && matchesSearch;
    });
  }, [allItems, filter, searchQuery]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <FlatList
        data={filteredItems}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <>
            <Text style={styles.headerTitle}>Tahlil Sonuçları</Text>

            <LabPhotoPicker />

            <View style={styles.searchWrap}>
              <Ionicons name="search" size={18} color={colors.textMuted} />
              <TextInput
                style={styles.searchInput}
                placeholder="Tahlil ara (Örn: Nötrofil, CEA, Hemoglobin)..."
                placeholderTextColor={colors.textMuted}
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
              {searchQuery ? (
                <TouchableOpacity onPress={() => setSearchQuery('')}>
                  <Ionicons name="close-circle" size={18} color={colors.textMuted} />
                </TouchableOpacity>
              ) : null}
            </View>

            <View style={styles.filterContainer}>
              <TouchableOpacity
                style={[styles.filterTab, filter === 'all' && styles.filterTabActive]}
                onPress={() => setFilter('all')}
              >
                <Text style={[styles.filterText, filter === 'all' && styles.filterTextActive]}>
                  Tüm Değerler ({allItems.length})
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.filterTab, filter === 'abnormal' && styles.filterTabActive]}
                onPress={() => setFilter('abnormal')}
              >
                <View style={styles.abnormalTabRow}>
                  <View style={styles.redDot} />
                  <Text style={[styles.filterText, filter === 'abnormal' && styles.filterTextActive]}>
                    Referans Dışı ({abnormalCount})
                  </Text>
                </View>
              </TouchableOpacity>
            </View>

            <Card style={styles.commentCard}>
              <SectionTitle icon="chatbubble-ellipses-outline" title="Doktorunuzun Değerlendirmesi" />
              <View style={styles.doctorRow}>
                <View style={styles.doctorIconWrap}>
                  <Ionicons name="person-outline" size={16} color={colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.doctorName}>{doctorComment.doctor}</Text>
                  <Text style={styles.doctorDate}>{doctorComment.date}</Text>
                </View>
              </View>
              <Text style={styles.commentText}>{doctorComment.text}</Text>
            </Card>
          </>
        }
        renderItem={({ item }) => (
          <View style={styles.itemCard}>
            <Text style={styles.groupTag}>{item.group}</Text>
            <LabResultRow
              name={item.name}
              value={item.value}
              unit={item.unit}
              range={item.range}
              status={item.status}
            />
          </View>
        )}
        ListEmptyComponent={
          <Card>
            <Text style={styles.emptyText}>Aramanızla eşleşen tahlil sonucu bulunamadı.</Text>
          </Card>
        }
        ListFooterComponent={
          <Card style={styles.prescriptionCard}>
            <View style={styles.prescriptionHeader}>
              <View style={styles.prescriptionTitleRow}>
                <Ionicons name="document-text-outline" size={20} color={colors.white} />
                <Text style={styles.prescriptionTitle}>Online e-Reçete</Text>
              </View>
              <View style={styles.statusPill}>
                <Ionicons name="checkmark-circle" size={13} color={colors.accent} />
                <Text style={styles.statusPillText}>{onlinePrescription.status}</Text>
              </View>
            </View>

            <View style={styles.rxCodeBox}>
              <Text style={styles.rxCodeLabel}>E-REÇETE KODU:</Text>
              <Text style={styles.rxCodeValue}>{onlinePrescription.code}</Text>
            </View>

            <Text style={styles.prescriptionBasedOn}>{onlinePrescription.basedOn}</Text>
            {onlinePrescription.items.map((item, i) => (
              <View key={i} style={styles.prescriptionItemRow}>
                <View style={styles.prescriptionDot} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.prescriptionItemName}>{item.name}</Text>
                  <Text style={styles.prescriptionItemInstruction}>{item.instruction}</Text>
                </View>
              </View>
            ))}

            <View style={styles.prescriptionFooter}>
              <Text style={styles.prescriptionFooterText}>
                {onlinePrescription.doctor} • {onlinePrescription.date}
              </Text>
            </View>
          </Card>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { padding: spacing.md, paddingBottom: spacing.xl },
  headerTitle: { fontSize: 24, fontWeight: '800', color: colors.text, marginBottom: spacing.sm },
  searchWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.card, borderRadius: radius.sm, paddingHorizontal: 12, paddingVertical: 8, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.sm },
  searchInput: { flex: 1, marginLeft: 8, fontSize: 13.5, color: colors.text },
  filterContainer: { flexDirection: 'row', backgroundColor: '#E2E8F0', borderRadius: radius.sm + 2, padding: 4, marginBottom: spacing.md },
  filterTab: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: radius.sm - 2 },
  filterTabActive: { backgroundColor: colors.card, ...shadow },
  abnormalTabRow: { flexDirection: 'row', alignItems: 'center' },
  redDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.danger, marginRight: 6 },
  filterText: { fontSize: 12.5, fontWeight: '600', color: colors.textMuted },
  filterTextActive: { color: colors.text, fontWeight: '700' },
  commentCard: { borderLeftWidth: 4, borderLeftColor: colors.primary },
  doctorRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm },
  doctorIconWrap: { width: 32, height: 32, borderRadius: radius.sm, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center', marginRight: spacing.sm },
  doctorName: { fontSize: 13.5, fontWeight: '700', color: colors.text },
  doctorDate: { fontSize: 11, color: colors.textMuted, marginTop: 1 },
  commentText: { fontSize: 13, color: colors.text, lineHeight: 20 },
  itemCard: { backgroundColor: colors.card, borderRadius: radius.md, paddingHorizontal: spacing.md, paddingTop: spacing.sm, marginBottom: spacing.sm, ...shadow },
  groupTag: { fontSize: 10.5, fontWeight: '700', color: colors.primary, textTransform: 'uppercase' },
  emptyText: { fontSize: 13.5, color: colors.textMuted, textAlign: 'center', paddingVertical: spacing.md },
  prescriptionCard: { backgroundColor: colors.primaryDark, padding: 0, overflow: 'hidden', marginTop: spacing.sm },
  prescriptionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.md, paddingTop: spacing.md, paddingBottom: spacing.sm },
  prescriptionTitleRow: { flexDirection: 'row', alignItems: 'center' },
  prescriptionTitle: { color: colors.white, fontWeight: '700', fontSize: 16, marginLeft: 8 },
  statusPill: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.white, paddingHorizontal: spacing.sm, paddingVertical: 4, borderRadius: radius.sm },
  statusPillText: { fontSize: 11, color: colors.accent, fontWeight: '700', marginLeft: 4 },
  rxCodeBox: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: 'rgba(255,255,255,0.15)', marginHorizontal: spacing.md, marginBottom: spacing.sm, paddingHorizontal: spacing.sm + 4, paddingVertical: spacing.xs + 4, borderRadius: radius.sm },
  rxCodeLabel: { color: '#C9D6F5', fontSize: 11, fontWeight: '700' },
  rxCodeValue: { color: colors.white, fontSize: 15, fontWeight: '800', letterSpacing: 1 },
  prescriptionBasedOn: { color: '#EAF0FE', fontSize: 11.5, paddingHorizontal: spacing.md, marginBottom: spacing.sm, fontStyle: 'italic' },
  prescriptionItemRow: { flexDirection: 'row', alignItems: 'flex-start', backgroundColor: colors.white, marginHorizontal: spacing.md, marginBottom: spacing.sm, padding: spacing.sm, borderRadius: radius.sm },
  prescriptionDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.primary, marginTop: 6, marginRight: spacing.sm },
  prescriptionItemName: { fontSize: 13.5, fontWeight: '700', color: colors.text },
  prescriptionItemInstruction: { fontSize: 12, color: colors.textMuted, marginTop: 1 },
  prescriptionFooter: { paddingHorizontal: spacing.md, paddingBottom: spacing.md },
  prescriptionFooterText: { color: '#C9D6F5', fontSize: 11, fontWeight: '600' },
});