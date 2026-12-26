import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Card from '../components/Card';
import SectionTitle from '../components/SectionTitle';
import ActCustomForm from '../components/ActCustomForm';
import ActLogList from '../components/ActLogList';
import HomeCareSection from '../components/HomeCareSection';
import DietSection from '../components/DietSection';
import { colors, spacing, radius, shadow } from '../constants/theme';
import { patient } from '../data/patientData';
import { useAuth } from '../context/AuthContext';
import {
  addActLog,
  deleteActLog,
  fetchActLogs,
  updateActLogAmount,
} from '../services/actService';
import type { ActCategory, ActLog, ActPreset } from '../types';

export default function HealthScreen() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'act' | 'care' | 'diet'>('act');

  const [logs, setLogs] = useState<ActLog[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(true);
  const [logsError, setLogsError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const loadLogs = async () => {
    if (!user) return;
    setLoadingLogs(true);
    setLogsError(null);
    try {
      const data = await fetchActLogs(user.uid);
      setLogs(data);
    } catch {
      setLogsError('Firestore kayıtları yüklenemedi. İnternet veya Firebase ayarlarınızı kontrol edin.');
    } finally {
      setLoadingLogs(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await loadLogs();
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, [user]);

  const totalIntake = logs
    .filter((l) => l.category === 'intake')
    .reduce((sum, item) => sum + item.amount, 0);

  const totalOutput = logs
    .filter((l) => l.category === 'output')
    .reduce((sum, item) => sum + item.amount, 0);

  const balance = totalIntake - totalOutput;

  const getCurrentTime = () => {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  };

  const addPresetLog = async (preset: ActPreset, category: ActCategory) => {
    if (!user) return;
    try {
      const created = await addActLog(user.uid, {
        category,
        title: preset.label,
        portion: preset.portion,
        amount: preset.amount,
        time: getCurrentTime(),
      });
      setLogs((prev) => [created, ...prev]);
    } catch {
      Alert.alert('Hata', 'Kayıt Firestore veritabanına eklenemedi.');
    }
  };

  const addCustomLog = async (data: {
    category: ActCategory;
    title: string;
    portion: string;
    amount: number;
  }) => {
    if (!user) return;
    try {
      const created = await addActLog(user.uid, {
        ...data,
        time: getCurrentTime(),
      });
      setLogs((prev) => [created, ...prev]);
    } catch {
      Alert.alert('Hata', 'Kayıt eklenirken bir sorun oluştu.');
    }
  };

  const handleIncreaseAmount = async (log: ActLog) => {
    const updatedAmount = log.amount + 50;
    try {
      await updateActLogAmount(log.id, updatedAmount);
      setLogs((prev) =>
        prev.map((item) => (item.id === log.id ? { ...item, amount: updatedAmount } : item))
      );
    } catch {
      Alert.alert('Hata', 'Kayıt güncellenemedi.');
    }
  };

  const removeLog = async (id: string) => {
    try {
      await deleteActLog(id);
      setLogs((prev) => prev.filter((item) => item.id !== id));
    } catch {
      Alert.alert('Hata', 'Kayıt silinemedi.');
    }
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
        <Text style={styles.headerTitle}>Takip & Evde Bakım</Text>

        <View style={styles.topTabs}>
          <TouchableOpacity
            style={[styles.topTabBtn, activeTab === 'act' && styles.topTabBtnActive]}
            onPress={() => setActiveTab('act')}
          >
            <Ionicons name="water-outline" size={15} color={activeTab === 'act' ? colors.white : colors.textMuted} />
            <Text style={[styles.topTabText, activeTab === 'act' && styles.topTabTextActive]}>
              Aldığı-Çıkardığı
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.topTabBtn, activeTab === 'care' && styles.topTabBtnActive]}
            onPress={() => setActiveTab('care')}
          >
            <Ionicons name="bandage-outline" size={15} color={activeTab === 'care' ? colors.white : colors.textMuted} />
            <Text style={[styles.topTabText, activeTab === 'care' && styles.topTabTextActive]}>
              Evde Bakım
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.topTabBtn, activeTab === 'diet' && styles.topTabBtnActive]}
            onPress={() => setActiveTab('diet')}
          >
            <Ionicons name="nutrition-outline" size={15} color={activeTab === 'diet' ? colors.white : colors.textMuted} />
            <Text style={[styles.topTabText, activeTab === 'diet' && styles.topTabTextActive]}>
              Beslenme
            </Text>
          </TouchableOpacity>
        </View>

        {activeTab === 'act' && (
          <>
            <Card style={styles.summaryCard}>
              <Text style={styles.summaryHeader}>Günlük Sıvı ve Besin Dengesi (AÇT)</Text>
              <View style={styles.summaryRow}>
                <View style={styles.summaryBox}>
                  <Text style={styles.summaryLabel}>Toplam Aldığı</Text>
                  <Text style={[styles.summaryVal, { color: '#60A5FA' }]}>+{totalIntake} ml</Text>
                </View>
                <View style={styles.summaryDivider} />
                <View style={styles.summaryBox}>
                  <Text style={styles.summaryLabel}>Toplam Çıkardığı</Text>
                  <Text style={[styles.summaryVal, { color: '#F87171' }]}>-{totalOutput} ml</Text>
                </View>
                <View style={styles.summaryDivider} />
                <View style={styles.summaryBox}>
                  <Text style={styles.summaryLabel}>Net Denge</Text>
                  <Text style={[styles.summaryVal, { color: '#34D399' }]}>
                    {balance >= 0 ? `+${balance}` : balance} ml
                  </Text>
                </View>
              </View>
            </Card>

            <Card>
              <SectionTitle icon="add-circle-outline" title="Aldığı Ekle (Porsiyon Seçin)" />
              <View style={styles.presetGrid}>
                {patient.intakeOutput.intakePresets.map((item) => (
                  <TouchableOpacity key={item.id} style={styles.intakePresetBtn} onPress={() => addPresetLog(item, 'intake')}>
                    <View style={styles.presetTopRow}>
                      <Ionicons name="cafe-outline" size={16} color={colors.primary} />
                      <Text style={styles.intakeAmountTag}>+{item.amount} ml</Text>
                    </View>
                    <Text style={styles.presetLabel}>{item.label}</Text>
                    <Text style={styles.presetPortion}>{item.portion}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </Card>

            <Card>
              <SectionTitle icon="remove-circle-outline" title="Çıkardığı Ekle (İdrar / Stoma)" />
              <View style={styles.presetGrid}>
                {patient.intakeOutput.outputPresets.map((item) => (
                  <TouchableOpacity key={item.id} style={styles.outputPresetBtn} onPress={() => addPresetLog(item, 'output')}>
                    <View style={styles.presetTopRow}>
                      <Ionicons name="water-outline" size={16} color={colors.danger} />
                      <Text style={styles.outputAmountTag}>-{item.amount} ml</Text>
                    </View>
                    <Text style={styles.presetLabel}>{item.label}</Text>
                    <Text style={styles.presetPortion}>{item.portion}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </Card>

            <ActCustomForm onSubmit={addCustomLog} />

            <ActLogList
              logs={logs}
              loading={loadingLogs}
              error={logsError}
              onIncrease={handleIncreaseAmount}
              onRemove={removeLog}
            />
          </>
        )}

        {activeTab === 'care' && <HomeCareSection />}
        {activeTab === 'diet' && <DietSection />}

        <View style={{ height: spacing.xl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { padding: spacing.md },
  headerTitle: { fontSize: 24, fontWeight: '800', color: colors.text, marginBottom: spacing.sm },
  topTabs: { flexDirection: 'row', backgroundColor: '#E2E8F0', borderRadius: radius.sm + 2, padding: 4, marginBottom: spacing.md },
  topTabBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 9, borderRadius: radius.sm - 2 },
  topTabBtnActive: { backgroundColor: colors.primary, ...shadow },
  topTabText: { fontSize: 12, fontWeight: '700', color: colors.textMuted, marginLeft: 5 },
  topTabTextActive: { color: colors.white },
  summaryCard: { backgroundColor: colors.darkCard },
  summaryHeader: { color: '#94A3B8', fontSize: 12, fontWeight: '700', marginBottom: 10 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  summaryBox: { flex: 1, alignItems: 'center' },
  summaryDivider: { width: 1, height: 34, backgroundColor: 'rgba(255,255,255,0.15)' },
  summaryLabel: { color: '#CBD5E1', fontSize: 11, marginBottom: 4 },
  summaryVal: { fontSize: 17, fontWeight: '800' },
  presetGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  intakePresetBtn: { width: '48.5%', backgroundColor: colors.primaryLight, borderRadius: radius.sm, padding: 10, marginBottom: 8, borderWidth: 1, borderColor: '#BFDBFE' },
  outputPresetBtn: { width: '48.5%', backgroundColor: '#FEF2F2', borderRadius: radius.sm, padding: 10, marginBottom: 8, borderWidth: 1, borderColor: '#FECACA' },
  presetTopRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  intakeAmountTag: { fontSize: 12, fontWeight: '800', color: colors.primary },
  outputAmountTag: { fontSize: 12, fontWeight: '800', color: colors.danger },
  presetLabel: { fontSize: 13, fontWeight: '700', color: colors.text },
  presetPortion: { fontSize: 11, color: colors.textMuted, marginTop: 2 },
});