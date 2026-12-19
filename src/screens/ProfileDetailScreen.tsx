import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { ProfileStackParamList } from '../navigation/types';
import type { ProfileSectionKey } from '../types';
import Card from '../components/Card';
import InfoRow from '../components/InfoRow';
import BulletItem from '../components/BulletItem';
import { colors, spacing, radius } from '../constants/theme';
import { patient } from '../data/patientData';

type Props = NativeStackScreenProps<ProfileStackParamList, 'ProfileDetail'>;

export default function ProfileDetailScreen({ route, navigation }: Props) {
  const { section, title } = route.params;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{title}</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <Card>{renderSection(section)}</Card>
        <View style={{ height: spacing.xl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function renderSection(section: ProfileSectionKey) {
  switch (section) {
    case 'emergency':
      return (
        <>
          <InfoRow label="Kan Grubu" value={patient.bloodType} />
          <InfoRow
            label="Acil Durum Yakını"
            value={`${patient.emergencyContact.name} (${patient.emergencyContact.relation})`}
          />
          <InfoRow label="Yakın Telefonu" value={patient.emergencyContact.phone} />
          <View style={styles.allergyBox}>
            <View style={styles.allergyHeader}>
              <Ionicons name="warning-outline" size={16} color={colors.danger} />
              <Text style={styles.allergyTitle}>İlaç ve Madde Alerjileri</Text>
            </View>
            {patient.allergies.map((a, i) => (
              <BulletItem key={i} text={a} color={colors.danger} />
            ))}
          </View>
        </>
      );
    case 'physicalMetrics':
      return (
        <>
          <InfoRow label="Boy" value={patient.physicalMetrics.height} />
          <InfoRow label="Güncel Kilo" value={patient.physicalMetrics.weight} />
          <InfoRow label="Vücut Yüzey Alanı (BSA)" value={patient.physicalMetrics.bsa} />
          <InfoRow label="Damar Yolu / Port" value={patient.physicalMetrics.portStatus} />
        </>
      );
    case 'careTeam':
      return (
        <>
          <View style={styles.staffRow}>
            <View style={styles.staffIconWrap}>
              <Ionicons name="person-outline" size={18} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.staffName}>{patient.doctor.name}</Text>
              <Text style={styles.staffRole}>{patient.doctor.branch}</Text>
              <Text style={styles.staffPhone}>{patient.doctor.phone}</Text>
            </View>
          </View>
          <View style={[styles.staffRow, { marginBottom: 0 }]}>
            <View style={[styles.staffIconWrap, { backgroundColor: colors.accentLight }]}>
              <Ionicons name="heart-outline" size={18} color={colors.accent} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.staffName}>{patient.nurse.name}</Text>
              <Text style={styles.staffRole}>Onkoloji Eğitim & Takip Hemşiresi</Text>
              <Text style={styles.staffPhone}>{patient.nurse.phone}</Text>
            </View>
          </View>
        </>
      );
    case 'hospital':
      return (
        <>
          <InfoRow label="Merkez" value={patient.currentHospital} />
          <InfoRow label="Takip Başlangıcı" value={patient.admissionDate} />
        </>
      );
    case 'hospitalHistory':
      return patient.hospitalHistory.map((h, i) => (
        <View key={i} style={[styles.historyRow, i === patient.hospitalHistory.length - 1 && { borderBottomWidth: 0 }]}>
          <Text style={styles.historyHospital}>{h.hospital}</Text>
          <Text style={styles.historyDetail}>{h.date} — {h.reason}</Text>
        </View>
      ));
    case 'chronic':
      return patient.chronicIllnesses.map((c, i) => <BulletItem key={i} text={c} color={colors.danger} />);
    case 'pastIllnesses':
      return patient.pastIllnesses.map((p, i) => <BulletItem key={i} text={p} color={colors.textMuted} />);
    case 'surgeries':
      return patient.surgeries.map((s, i) => (
        <View key={i} style={[styles.historyRow, i === patient.surgeries.length - 1 && { borderBottomWidth: 0 }]}>
          <Text style={styles.historyHospital}>{s.name}</Text>
          <Text style={styles.historyDetail}>{s.date}</Text>
        </View>
      ));
    case 'medications':
      return patient.medications.map((m, i) => (
        <View key={i} style={[styles.medBlock, i === patient.medications.length - 1 && { borderBottomWidth: 0 }]}>
          <View style={styles.medTopRow}>
            <Text style={styles.medName}>{m.name}</Text>
            {m.time ? (
              <View style={styles.medTimePill}>
                <Text style={styles.medTimeText}>{m.time}</Text>
              </View>
            ) : null}
          </View>
          <Text style={styles.medDosage}>{m.dosage}</Text>
          <Text style={styles.medPurpose}>{m.purpose}</Text>
        </View>
      ));
    default:
      return <Text style={styles.emptyText}>Bilgi bulunamadı.</Text>;
  }
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.sm, paddingBottom: spacing.sm, paddingTop: spacing.xs },
  backBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  container: { padding: spacing.md },
  allergyBox: { marginTop: spacing.md, backgroundColor: '#FEF2F2', padding: spacing.sm + 4, borderRadius: radius.sm, borderWidth: 1, borderColor: '#FECACA' },
  allergyHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.xs + 2 },
  allergyTitle: { fontSize: 13.5, fontWeight: '700', color: colors.danger, marginLeft: 6 },
  staffRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md },
  staffIconWrap: { width: 40, height: 40, borderRadius: 12, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center', marginRight: spacing.sm + 2 },
  staffName: { fontSize: 14.5, fontWeight: '700', color: colors.text },
  staffRole: { fontSize: 12.5, color: colors.textMuted, marginTop: 2 },
  staffPhone: { fontSize: 12.5, color: colors.primary, marginTop: 3, fontWeight: '700' },
  historyRow: { paddingVertical: spacing.sm, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  historyHospital: { fontSize: 14, fontWeight: '700', color: colors.text },
  historyDetail: { fontSize: 12.5, color: colors.textMuted, marginTop: 3 },
  medBlock: { paddingVertical: spacing.sm + 2, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  medTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  medName: { fontSize: 15, fontWeight: '700', color: colors.text, flex: 1 },
  medTimePill: { backgroundColor: colors.primaryLight, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  medTimeText: { fontSize: 11, fontWeight: '700', color: colors.primary },
  medDosage: { fontSize: 12.5, color: colors.textMuted, marginTop: 3 },
  medPurpose: { fontSize: 13, color: colors.text, marginTop: 3, fontWeight: '500' },
  emptyText: { fontSize: 13.5, color: colors.textMuted },
});