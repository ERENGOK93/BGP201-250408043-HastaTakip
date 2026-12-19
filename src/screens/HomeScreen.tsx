import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { HomeStackParamList, MainTabParamList } from '../navigation/types';
import type { VitalStatus, WeatherAdvice } from '../types';
import Card from '../components/Card';
import SectionTitle from '../components/SectionTitle';
import BulletItem from '../components/BulletItem';
import SurgeryBanner from '../components/SurgeryBanner';
import { colors, spacing, radius, shadow } from '../constants/theme';
import { patient } from '../data/patientData';
import { fetchPatientWeatherAdvice } from '../services/api';

type Props = CompositeScreenProps<
  NativeStackScreenProps<HomeStackParamList, 'HomeMain'>,
  BottomTabScreenProps<MainTabParamList>
>;

export default function HomeScreen({ navigation }: Props) {
  const [medList, setMedList] = useState(patient.medications);
  const [weather, setWeather] = useState<WeatherAdvice | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(true);
  const [weatherError, setWeatherError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const loadWeather = async () => {
    setWeatherLoading(true);
    setWeatherError(null);
    try {
      const data = await fetchPatientWeatherAdvice();
      setWeather(data);
    } catch {
      setWeatherError('Hava durumu uyarısı yüklenemedi.');
    } finally {
      setWeatherLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await loadWeather();
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadWeather();
  }, []);

  const toggleMed = (index: number) => {
    setMedList((prev) =>
      prev.map((m, i) => (i === index ? { ...m, takenToday: !m.takenToday } : m))
    );
  };

  const getVitalBadge = (status: VitalStatus) => {
    if (status === 'high') return { bg: colors.dangerLight, color: colors.danger, text: 'Kritik' };
    if (status === 'warning') return { bg: colors.warningLight, color: colors.warning, text: 'Takip' };
    return { bg: colors.accentLight, color: colors.accent, text: 'Normal' };
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
      >
        <View style={styles.topBar}>
          <View style={{ flex: 1 }}>
            <Text style={styles.greeting}>Onkoloji Takip Asistanı 🎗️</Text>
            <Text style={styles.patientName}>{patient.name}</Text>
          </View>
          <View style={styles.bloodBadge}>
            <Ionicons name="water" size={15} color={colors.danger} />
            <Text style={styles.bloodText}>{patient.bloodType}</Text>
          </View>
        </View>

        <View style={styles.alertBanner}>
          <Ionicons name="alert-circle" size={18} color={colors.danger} />
          <Text style={styles.alertBannerText}>
            <Text style={{ fontWeight: '800' }}>Unutmayın: </Text>
            Ateşiniz 38°C üstüne çıkarsa hemen Acil Servise başvurun.
          </Text>
        </View>

        {/* Harici REST API: Günlük Hava & UV Uyarısı */}
        <Card style={styles.weatherCard}>
          <View style={styles.cardHeaderFlex}>
            <SectionTitle icon="partly-sunny-outline" title="Günlük Hava & Tedavi Uyarısı" />
            <TouchableOpacity onPress={loadWeather}>
              <Ionicons name="refresh" size={18} color={colors.primary} />
            </TouchableOpacity>
          </View>
          {weatherLoading ? (
            <ActivityIndicator size="small" color={colors.primary} />
          ) : weatherError ? (
            <Text style={styles.weatherErr}>{weatherError}</Text>
          ) : weather ? (
            <View>
              <Text style={styles.weatherMeta}>
                Ankara: {weather.temperature}°C • Rüzgar: {weather.windSpeed} km/s • UV: {weather.uvIndex}
              </Text>
              <Text style={styles.weatherAdvice}>{weather.warningText}</Text>
            </View>
          ) : null}
        </Card>

        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionHeaderTitle}>Aktif Tedavi & Seans Rehberi</Text>
          <Text style={styles.sectionHeaderSub}>Öncesi & Sonrası İçin Dokunun</Text>
        </View>

        {patient.cancerTreatments.map((tr) => (
          <TouchableOpacity
            key={tr.id}
            style={[styles.treatmentBanner, { borderLeftColor: tr.color }]}
            activeOpacity={0.85}
            onPress={() => navigation.navigate('TreatmentPrep', { treatmentId: tr.id })}
          >
            <View style={[styles.treatmentIconBox, { backgroundColor: tr.color + '18' }]}>
              <Ionicons name={tr.icon} size={22} color={tr.color} />
            </View>
            <View style={{ flex: 1 }}>
              <View style={styles.treatmentTopLine}>
                <Text style={[styles.treatmentTypeTag, { color: tr.color }]}>
                  {tr.type.toUpperCase()}
                </Text>
                <Text style={styles.treatmentDateText}>
                  {tr.date} • {tr.time}
                </Text>
              </View>
              <Text style={styles.treatmentTitle}>{tr.name}</Text>
              <Text style={styles.treatmentSub}>
                Öncesinde ve sonrasında yapılması gerekenler için dokunun →
              </Text>
            </View>
          </TouchableOpacity>
        ))}

        {patient.upcomingSurgery.hasSurgery ? (
          <View style={{ marginTop: spacing.xs }}>
            <SurgeryBanner
              surgery={patient.upcomingSurgery}
              onPress={() => navigation.navigate('SurgeryPrep')}
            />
          </View>
        ) : null}

        <TouchableOpacity
          style={styles.quickActionCard}
          activeOpacity={0.85}
          onPress={() => navigation.navigate('Saglik')}
        >
          <View style={styles.quickActionIcon}>
            <Ionicons name="water" size={22} color={colors.white} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.quickActionTitle}>Aldığı - Çıkardığı (AÇT) & Evde Bakım</Text>
            <Text style={styles.quickActionSub}>
              Porsiyon bazlı sıvı/idrar girişi yapın ve bakım videolarını izleyin
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.primary} />
        </TouchableOpacity>

        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionHeaderTitle}>Hayati Bulgularım</Text>
          <Text style={styles.sectionHeaderSub}>Son Ölçümler</Text>
        </View>
        <View style={styles.vitalsGrid}>
          {patient.vitals.map((vital) => {
            const badge = getVitalBadge(vital.status);
            return (
              <View key={vital.id} style={styles.vitalCard}>
                <View style={styles.vitalTop}>
                  <View style={styles.vitalIconBox}>
                    <Ionicons name={vital.icon} size={18} color={colors.primary} />
                  </View>
                  <View style={[styles.vitalStatusPill, { backgroundColor: badge.bg }]}>
                    <Text style={[styles.vitalStatusText, { color: badge.color }]}>
                      {badge.text}
                    </Text>
                  </View>
                </View>
                <Text style={styles.vitalValue}>
                  {vital.value} <Text style={styles.vitalUnit}>{vital.unit}</Text>
                </Text>
                <Text style={styles.vitalLabel}>{vital.label}</Text>
                <Text style={styles.vitalMeta}>Hedef: {vital.target}</Text>
              </View>
            );
          })}
        </View>

        <Card style={styles.stageCard}>
          <View style={styles.stageTopRow}>
            <Ionicons name="ribbon-outline" size={20} color={colors.white} />
            <Text style={styles.stageLabel}>{patient.stage.label}</Text>
          </View>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${patient.stage.progress * 100}%` }]} />
          </View>
          <Text style={styles.stageDesc}>{patient.stage.description}</Text>
        </Card>

        <Card>
          <View style={styles.cardHeaderFlex}>
            <SectionTitle icon="medkit-outline" title="Bugünkü İlaç & Destek Takibi" />
            <Text style={styles.medCounter}>
              {medList.filter((m) => m.takenToday).length}/{medList.length} Alındı
            </Text>
          </View>
          {medList.map((med, i) => (
            <TouchableOpacity
              key={med.name}
              style={[styles.medRow, i !== medList.length - 1 && styles.rowBorder]}
              onPress={() => toggleMed(i)}
              activeOpacity={0.7}
            >
              <View style={[styles.checkCircle, med.takenToday && styles.checkCircleActive]}>
                {med.takenToday ? <Ionicons name="checkmark" size={14} color={colors.white} /> : null}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.medName, med.takenToday && styles.medNameTaken]}>
                  {med.name}
                </Text>
                <Text style={styles.medDosage}>{med.dosage}</Text>
              </View>
              {med.time ? (
                <View style={styles.timeBadge}>
                  <Ionicons name="time-outline" size={12} color={colors.primary} />
                  <Text style={styles.timeBadgeText}>{med.time}</Text>
                </View>
              ) : null}
            </TouchableOpacity>
          ))}
        </Card>

        <Card>
          <SectionTitle icon="warning-outline" title="Kanser Tedavisinde Kritik Kurallar" />
          {patient.attentionPoints.map((point, i) => (
            <BulletItem key={i} text={point} color={colors.warning} />
          ))}
        </Card>

        <View style={{ height: spacing.xl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { padding: spacing.md },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm },
  greeting: { fontSize: 13.5, color: colors.primary, fontWeight: '700' },
  patientName: { fontSize: 23, fontWeight: '800', color: colors.text, marginTop: 2 },
  bloodBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.dangerLight, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  bloodText: { color: colors.danger, fontWeight: '800', fontSize: 13, marginLeft: 4 },
  alertBanner: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FEF2F2', borderWidth: 1, borderColor: '#FECACA', borderRadius: radius.sm, paddingHorizontal: spacing.sm + 2, paddingVertical: spacing.xs + 4, marginBottom: spacing.md },
  alertBannerText: { fontSize: 12, color: '#991B1B', marginLeft: 6, flex: 1 },
  weatherCard: { borderLeftWidth: 4, borderLeftColor: colors.primary },
  weatherMeta: { fontSize: 13, fontWeight: '700', color: colors.text, marginBottom: 4 },
  weatherAdvice: { fontSize: 12.5, color: colors.textMuted, lineHeight: 18 },
  weatherErr: { fontSize: 12.5, color: colors.danger },
  sectionHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: spacing.sm, marginTop: spacing.xs },
  sectionHeaderTitle: { fontSize: 16, fontWeight: '800', color: colors.text },
  sectionHeaderSub: { fontSize: 11.5, color: colors.textMuted, fontWeight: '600' },
  treatmentBanner: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.card, borderRadius: radius.md, padding: spacing.sm + 4, marginBottom: spacing.sm + 2, borderLeftWidth: 5, ...shadow },
  treatmentIconBox: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: spacing.sm + 2 },
  treatmentTopLine: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 },
  treatmentTypeTag: { fontSize: 11, fontWeight: '800' },
  treatmentDateText: { fontSize: 11, color: colors.textMuted, fontWeight: '600' },
  treatmentTitle: { fontSize: 14.5, fontWeight: '700', color: colors.text },
  treatmentSub: { fontSize: 11.5, color: colors.primary, marginTop: 3, fontWeight: '600' },
  quickActionCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.primaryLight, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.md, borderWidth: 1, borderColor: '#BFDBFE' },
  quickActionIcon: { width: 42, height: 42, borderRadius: 12, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', marginRight: spacing.sm + 2 },
  quickActionTitle: { fontSize: 14.5, fontWeight: '800', color: colors.primaryDark },
  quickActionSub: { fontSize: 12, color: colors.text, marginTop: 2, lineHeight: 16 },
  vitalsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: spacing.sm },
  vitalCard: { width: '48.2%', backgroundColor: colors.card, borderRadius: radius.md, padding: spacing.sm + 4, marginBottom: spacing.sm + 2, ...shadow },
  vitalTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm },
  vitalIconBox: { width: 32, height: 32, borderRadius: 10, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center' },
  vitalStatusPill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  vitalStatusText: { fontSize: 10.5, fontWeight: '700' },
  vitalValue: { fontSize: 18, fontWeight: '800', color: colors.text },
  vitalUnit: { fontSize: 11.5, fontWeight: '500', color: colors.textMuted },
  vitalLabel: { fontSize: 13, fontWeight: '700', color: colors.text, marginTop: 2 },
  vitalMeta: { fontSize: 10.5, color: colors.textMuted, marginTop: 4 },
  stageCard: { backgroundColor: colors.primary },
  stageTopRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm },
  stageLabel: { color: colors.white, fontWeight: '700', fontSize: 15, marginLeft: 8 },
  progressTrack: { height: 8, backgroundColor: 'rgba(255,255,255,0.3)', borderRadius: 4, overflow: 'hidden', marginBottom: spacing.sm },
  progressFill: { height: '100%', backgroundColor: colors.white, borderRadius: 4 },
  stageDesc: { color: '#EAF0FE', fontSize: 12.5, lineHeight: 18 },
  cardHeaderFlex: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  medCounter: { fontSize: 12, fontWeight: '700', color: colors.accent, marginBottom: spacing.sm },
  medRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.sm },
  rowBorder: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  checkCircle: { width: 22, height: 22, borderRadius: 7, borderWidth: 2, borderColor: colors.primary, marginRight: spacing.sm + 2, alignItems: 'center', justifyContent: 'center' },
  checkCircleActive: { backgroundColor: colors.accent, borderColor: colors.accent },
  medName: { fontSize: 14, fontWeight: '700', color: colors.text },
  medNameTaken: { textDecorationLine: 'line-through', color: colors.textMuted },
  medDosage: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  timeBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.primaryLight, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, marginLeft: 6 },
  timeBadgeText: { fontSize: 11, fontWeight: '700', color: colors.primary, marginLeft: 3 },
});