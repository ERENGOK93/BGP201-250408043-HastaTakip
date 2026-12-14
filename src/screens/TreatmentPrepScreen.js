import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Card from '../components/Card';
import SectionTitle from '../components/SectionTitle';
import { colors, spacing, radius, shadow } from '../theme/theme';
import { patient } from '../data/patientData';

export default function TreatmentPrepScreen({ route, navigation }) {
  const initialId = route.params?.treatmentId || 'chemo';
  const [selectedId, setSelectedId] = useState(initialId);
  const [checked, setChecked] = useState({});

  const treatments = patient.cancerTreatments || [];
  const activeTreatment = treatments.find((t) => t.id === selectedId) || treatments[0];

  const toggleCheck = (key) => {
    setChecked((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  if (!activeTreatment) return null;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Üst Bar */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Onkoloji Tedavi Rehberi</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {/* Tedavi Türü Seçici (Kemoterapi | İmmünoterapi | Radyoterapi) */}
        <View style={styles.tabRow}>
          {treatments.map((item) => {
            const isActive = item.id === selectedId;
            return (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.tabButton,
                  isActive && { backgroundColor: item.color, borderColor: item.color },
                ]}
                onPress={() => setSelectedId(item.id)}
                activeOpacity={0.8}
              >
                <Ionicons
                  name={item.icon}
                  size={15}
                  color={isActive ? '#fff' : colors.textMuted}
                />
                <Text style={[styles.tabText, isActive && styles.tabTextActive]}>
                  {item.type}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Seçili Tedavi Özet Kartı */}
        <Card style={[styles.heroCard, { backgroundColor: activeTreatment.color }]}>
          <View style={styles.heroBadge}>
            <Ionicons name={activeTreatment.icon} size={14} color="#fff" />
            <Text style={styles.heroBadgeText}>{activeTreatment.type.toUpperCase()} RANDEVUSU</Text>
          </View>
          <Text style={styles.heroTitle}>{activeTreatment.name}</Text>

          <View style={styles.heroDivider} />

          <View style={styles.heroInfoRow}>
            <Ionicons name="calendar-outline" size={16} color="#fff" />
            <Text style={styles.heroInfoText}>
              {activeTreatment.date} — Saat {activeTreatment.time}
            </Text>
          </View>
          <View style={styles.heroInfoRow}>
            <Ionicons name="hourglass-outline" size={16} color="#fff" />
            <Text style={styles.heroInfoText}>Süre: {activeTreatment.duration}</Text>
          </View>
          <View style={styles.heroInfoRow}>
            <Ionicons name="location-outline" size={16} color="#fff" />
            <Text style={styles.heroInfoText}>{activeTreatment.unit}</Text>
          </View>
          <View style={styles.heroInfoRow}>
            <Ionicons name="person-outline" size={16} color="#fff" />
            <Text style={styles.heroInfoText}>{activeTreatment.doctor}</Text>
          </View>
        </Card>

        {/* TEDAVİ ÖNCESİ YAPILMASI GEREKENLER */}
        <Card style={styles.sectionCard}>
          <SectionTitle
            icon="checkmark-done-circle-outline"
            title={`${activeTreatment.type} Öncesinde Yapılması Gerekenler`}
          />
          <Text style={styles.helperSub}>
            Hazırlıklarınızı tamamladıkça maddelerin üzerine dokunarak işaretleyebilirsiniz:
          </Text>
          {activeTreatment.before.map((step, i) => {
            const key = `${activeTreatment.id}-before-${i}`;
            const isDone = !!checked[key];
            return (
              <TouchableOpacity
                key={key}
                style={styles.checkRow}
                onPress={() => toggleCheck(key)}
                activeOpacity={0.7}
              >
                <Ionicons
                  name={isDone ? 'checkbox' : 'square-outline'}
                  size={21}
                  color={isDone ? colors.accent : activeTreatment.color}
                />
                <Text style={[styles.checkText, isDone && styles.checkTextDone]}>{step}</Text>
              </TouchableOpacity>
            );
          })}
        </Card>

        {/* TEDAVİ SONRASI DİKKAT EDİLMESİ GEREKENLER */}
        <Card style={styles.sectionCard}>
          <SectionTitle
            icon="shield-checkmark-outline"
            title={`${activeTreatment.type} Sonrasında Dikkat Edilecekler`}
          />
          {activeTreatment.after.map((step, i) => {
            const key = `${activeTreatment.id}-after-${i}`;
            const isDone = !!checked[key];
            return (
              <TouchableOpacity
                key={key}
                style={styles.checkRow}
                onPress={() => toggleCheck(key)}
                activeOpacity={0.7}
              >
                <Ionicons
                  name={isDone ? 'checkbox' : 'alert-circle-outline'}
                  size={21}
                  color={isDone ? colors.accent : colors.warning}
                />
                <Text style={[styles.checkText, isDone && styles.checkTextDone]}>{step}</Text>
              </TouchableOpacity>
            );
          })}
        </Card>

        {/* Kırmızı Acil Uyarı Kartı */}
        <Card style={styles.emergencyCard}>
          <View style={styles.emergencyTop}>
            <Ionicons name="warning" size={22} color={colors.danger} />
            <Text style={styles.emergencyTitle}>Ne Zaman Acile Başvurmalı?</Text>
          </View>
          <Text style={styles.emergencyDesc}>
            • Ateşiniz <Text style={{ fontWeight: '800' }}>38.0°C</Text> ve üzerine çıkarsa (Ateş düşürücü içmeden önce ölçün){'\n'}
            • 24 saat içinde 3-4 kezden fazla durdurulamayan kusma veya sulu ishal olursa{'\n'}
            • İdrar çıkışınız ciddi oranda azalırsa veya kanama görülürse{'\n'}
            • Port bölgesinde kızarıklık, şişlik veya nefes darlığı gelişirse
          </Text>
          <View style={styles.contactFooter}>
            <Ionicons name="call" size={16} color={colors.danger} />
            <Text style={styles.contactFooterText}>
              Onkoloji Danışma: {patient.nurse.name} ({patient.nurse.phone})
            </Text>
          </View>
        </Card>

        <View style={{ height: spacing.xl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.sm,
    paddingBottom: spacing.sm,
    paddingTop: spacing.xs,
  },
  backBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 16, fontWeight: '800', color: colors.text },
  container: { padding: spacing.md },

  tabRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
    gap: 8,
  },
  tabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.card,
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow,
  },
  tabText: { fontSize: 11.5, fontWeight: '700', color: colors.textMuted, marginLeft: 5 },
  tabTextActive: { color: '#fff' },

  heroCard: { marginBottom: spacing.md },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 8,
  },
  heroBadgeText: { color: '#fff', fontSize: 10.5, fontWeight: '800', marginLeft: 5 },
  heroTitle: { color: '#fff', fontSize: 17, fontWeight: '800', marginBottom: 10 },
  heroDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(255,255,255,0.35)',
    marginBottom: 10,
  },
  heroInfoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  heroInfoText: { color: '#fff', fontSize: 12.5, marginLeft: 8, flex: 1, fontWeight: '500' },

  sectionCard: { marginBottom: spacing.md },
  helperSub: { fontSize: 12, color: colors.textMuted, marginBottom: spacing.sm },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  checkText: {
    flex: 1,
    fontSize: 13.5,
    color: colors.text,
    marginLeft: 10,
    lineHeight: 19,
  },
  checkTextDone: { textDecorationLine: 'line-through', color: colors.textMuted },

  emergencyCard: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  emergencyTop: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  emergencyTitle: { fontSize: 15, fontWeight: '800', color: colors.danger, marginLeft: 8 },
  emergencyDesc: { fontSize: 13, color: '#7F1D1D', lineHeight: 20 },
  contactFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#FCA5A5',
  },
  contactFooterText: { fontSize: 12.5, fontWeight: '700', color: colors.danger, marginLeft: 6 },
});