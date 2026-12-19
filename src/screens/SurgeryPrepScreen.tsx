import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { HomeStackParamList } from '../navigation/types';
import Card from '../components/Card';
import SectionTitle from '../components/SectionTitle';
import BulletItem from '../components/BulletItem';
import InfoRow from '../components/InfoRow';
import { colors, spacing, radius } from '../constants/theme';
import { patient } from '../data/patientData';

type Props = NativeStackScreenProps<HomeStackParamList, 'SurgeryPrep'>;

export default function SurgeryPrepScreen({ navigation }: Props) {
  const s = patient.upcomingSurgery;
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});

  if (!s.hasSurgery) {
    return (
      <SafeAreaView style={styles.safe}>
        <Text style={{ padding: spacing.md }}>Yaklaşan bir ameliyat bulunmuyor.</Text>
      </SafeAreaView>
    );
  }

  const totalCheckable = s.nightBeforeChecklist.length + s.whatToBring.length;
  const completedCount = Object.values(checkedItems).filter(Boolean).length;
  const progressPercent = Math.round((completedCount / totalCheckable) * 100);

  const toggleCheck = (key: string) => {
    setCheckedItems((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Ameliyat Hazırlık Asistanı</Text>
        <View style={{ width: 32 }} />
      </View>

      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <Card style={styles.summaryCard}>
          <View style={styles.summaryTopRow}>
            <Ionicons name="cut" size={22} color={colors.white} />
            <Text style={styles.summaryName}>{s.name}</Text>
          </View>
          <Text style={styles.summaryReason}>{s.reason}</Text>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryRow}>
            <Ionicons name="calendar-outline" size={15} color={colors.white} />
            <Text style={styles.summaryText}>{s.date} — Saat {s.time}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Ionicons name="location-outline" size={15} color={colors.white} />
            <Text style={styles.summaryText}>{s.location}</Text>
          </View>
          <View style={styles.prepProgressBox}>
            <View style={styles.prepProgressHeader}>
              <Text style={styles.prepProgressLabel}>Hazırlık Tamamlama Oranı</Text>
              <Text style={styles.prepProgressPercent}>%{progressPercent}</Text>
            </View>
            <View style={styles.prepTrack}>
              <View style={[styles.prepFill, { width: `${progressPercent}%` }]} />
            </View>
          </View>
        </Card>

        <Card>
          <SectionTitle icon="information-circle-outline" title="Ameliyat Bilgileri" />
          <InfoRow label="Cerrah" value={s.surgeon} />
          <InfoRow label="Anestezi Türü" value={s.anesthesiaType} />
          <InfoRow label="Tahmini Süre" value={s.estimatedDuration} />
          <InfoRow label="Hastane" value={s.hospital} />
        </Card>

        <Card style={styles.warnCard}>
          <SectionTitle icon="restaurant-outline" title="Yemek ve Su İçme Kuralları" />
          <BulletItem text={s.fasting.foodCutoff} color={colors.danger} />
          <BulletItem text={s.fasting.waterCutoff} color={colors.danger} />
          <View style={styles.noteBox}>
            <Text style={styles.noteText}>{s.fasting.note}</Text>
          </View>
        </Card>

        <Card>
          <SectionTitle icon="moon-outline" title="Ameliyattan Önceki Gece (İşaretleyin)" />
          {s.nightBeforeChecklist.map((item, i) => {
            const key = `night-${i}`;
            const done = !!checkedItems[key];
            return (
              <TouchableOpacity key={key} style={styles.checkItemRow} onPress={() => toggleCheck(key)}>
                <Ionicons name={done ? 'checkbox' : 'square-outline'} size={20} color={done ? colors.accent : colors.textMuted} />
                <Text style={[styles.checkItemText, done && styles.checkItemDone]}>{item}</Text>
              </TouchableOpacity>
            );
          })}
        </Card>

        <Card>
          <SectionTitle icon="bag-check-outline" title="Yanınızda Getirmeniz Gerekenler" />
          {s.whatToBring.map((item, i) => {
            const key = `bring-${i}`;
            const done = !!checkedItems[key];
            return (
              <TouchableOpacity key={key} style={styles.checkItemRow} onPress={() => toggleCheck(key)}>
                <Ionicons name={done ? 'checkbox' : 'square-outline'} size={20} color={done ? colors.accent : colors.textMuted} />
                <Text style={[styles.checkItemText, done && styles.checkItemDone]}>{item}</Text>
              </TouchableOpacity>
            );
          })}
        </Card>

        <Card style={styles.nurseCard}>
          <SectionTitle icon="heart-outline" title="Hemşirenizin Önemle Belirttikleri" />
          {s.nurseNotes.map((item, i) => (
            <BulletItem key={i} text={item} color={colors.primaryDark} />
          ))}
        </Card>

        <View style={{ height: spacing.xl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.sm, paddingBottom: spacing.sm },
  backBtn: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  container: { padding: spacing.md },
  summaryCard: { backgroundColor: colors.danger },
  summaryTopRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.xs },
  summaryName: { color: colors.white, fontSize: 16, fontWeight: '700', marginLeft: 8, flex: 1 },
  summaryReason: { color: 'rgba(255,255,255,0.9)', fontSize: 12.5, marginBottom: spacing.sm },
  summaryDivider: { height: StyleSheet.hairlineWidth, backgroundColor: 'rgba(255,255,255,0.4)', marginBottom: spacing.sm },
  summaryRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  summaryText: { color: colors.white, fontSize: 12.5, marginLeft: 8, flex: 1 },
  prepProgressBox: { marginTop: spacing.sm, backgroundColor: 'rgba(0,0,0,0.15)', padding: spacing.sm, borderRadius: radius.sm },
  prepProgressHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  prepProgressLabel: { color: colors.white, fontSize: 11.5, fontWeight: '600' },
  prepProgressPercent: { color: colors.white, fontSize: 12, fontWeight: '800' },
  prepTrack: { height: 6, backgroundColor: 'rgba(255,255,255,0.3)', borderRadius: 3, overflow: 'hidden' },
  prepFill: { height: '100%', backgroundColor: colors.white, borderRadius: 3 },
  warnCard: { borderWidth: 1, borderColor: colors.danger + '33' },
  noteBox: { backgroundColor: colors.primaryLight, borderRadius: radius.sm, padding: spacing.sm, marginTop: spacing.xs },
  noteText: { fontSize: 12, color: colors.primaryDark, lineHeight: 17 },
  checkItemRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  checkItemText: { fontSize: 13.5, color: colors.text, marginLeft: 10, flex: 1, lineHeight: 18 },
  checkItemDone: { textDecorationLine: 'line-through', color: colors.textMuted },
  nurseCard: { backgroundColor: colors.primaryLight },
});