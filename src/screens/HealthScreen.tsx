import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Card from '../components/Card';
import SectionTitle from '../components/SectionTitle';
import DietFoodItem from '../components/DietFoodItem';
import { colors, spacing, radius, shadow } from '../constants/theme';
import { patient } from '../data/patientData';
import { useAuth } from '../context/AuthContext';
import {
  addActLog,
  deleteActLog,
  fetchActLogs,
  updateActLogAmount,
} from '../services/actService';
import { validateActForm } from '../utils/validation';
import type { ActCategory, ActLog, ActPreset } from '../types';

export default function HealthScreen() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'act' | 'care' | 'diet'>('act');

  const [logs, setLogs] = useState<ActLog[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(true);
  const [logsError, setLogsError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const [customTitle, setCustomTitle] = useState('');
  const [customPortion, setCustomPortion] = useState('');
  const [customAmount, setCustomAmount] = useState('');
  const [customCategory, setCustomCategory] = useState<ActCategory>('intake');
  const [formError, setFormError] = useState<string | null>(null);

  const [expandedCareId, setExpandedCareId] = useState<string | null>('stoma');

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
    const h = String(now.getHours()).padStart(2, '0');
    const m = String(now.getMinutes()).padStart(2, '0');
    return `${h}:${m}`;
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

  const addCustomLog = async () => {
    if (!user) return;
    const err = validateActForm(customTitle, customAmount);
    if (err) {
      setFormError(err);
      return;
    }
    setFormError(null);
    try {
      const created = await addActLog(user.uid, {
        category: customCategory,
        title: customTitle.trim(),
        portion: customPortion.trim() || '1 Porsiyon',
        amount: Number(customAmount),
        time: getCurrentTime(),
      });
      setLogs((prev) => [created, ...prev]);
      setCustomTitle('');
      setCustomPortion('');
      setCustomAmount('');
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
                  <TouchableOpacity
                    key={item.id}
                    style={styles.intakePresetBtn}
                    onPress={() => addPresetLog(item, 'intake')}
                  >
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
                  <TouchableOpacity
                    key={item.id}
                    style={styles.outputPresetBtn}
                    onPress={() => addPresetLog(item, 'output')}
                  >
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

            <Card>
              <SectionTitle icon="create-outline" title="Özel Porsiyon / Miktar Girişi" />
              {formError ? <Text style={styles.formError}>{formError}</Text> : null}
              <View style={styles.typeSwitchRow}>
                <TouchableOpacity
                  style={[styles.typeSwitchBtn, customCategory === 'intake' && styles.typeSwitchIntakeActive]}
                  onPress={() => setCustomCategory('intake')}
                >
                  <Text style={[styles.typeSwitchText, customCategory === 'intake' && { color: colors.white }]}>
                    + Aldığı
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.typeSwitchBtn, customCategory === 'output' && styles.typeSwitchOutputActive]}
                  onPress={() => setCustomCategory('output')}
                >
                  <Text style={[styles.typeSwitchText, customCategory === 'output' && { color: colors.white }]}>
                    - Çıkardığı
                  </Text>
                </TouchableOpacity>
              </View>

              <TextInput
                style={styles.input}
                placeholder="Ne alındı / çıkarıldı? (Örn: Ihlamur, İdrar)"
                placeholderTextColor={colors.textMuted}
                value={customTitle}
                onChangeText={setCustomTitle}
              />
              <View style={styles.inputRow}>
                <TextInput
                  style={[styles.input, { flex: 1, marginRight: 8 }]}
                  placeholder="Porsiyon"
                  placeholderTextColor={colors.textMuted}
                  value={customPortion}
                  onChangeText={setCustomPortion}
                />
                <TextInput
                  style={[styles.input, { width: 110 }]}
                  placeholder="Miktar (ml)"
                  placeholderTextColor={colors.textMuted}
                  keyboardType="numeric"
                  value={customAmount}
                  onChangeText={setCustomAmount}
                />
              </View>
              <TouchableOpacity style={styles.saveBtn} onPress={addCustomLog}>
                <Ionicons name="checkmark-circle-outline" size={18} color={colors.white} />
                <Text style={styles.saveBtnText}>Kaydı Firestore'a Ekle</Text>
              </TouchableOpacity>
            </Card>

            <Card>
              <SectionTitle icon="list-outline" title="Bugünkü AÇT Kayıt Çizelgesi" />
              {loadingLogs ? (
                <ActivityIndicator size="small" color={colors.primary} style={{ padding: spacing.md }} />
              ) : logsError ? (
                <Text style={styles.formError}>{logsError}</Text>
              ) : logs.length === 0 ? (
                <Text style={styles.emptyText}>Henüz kayıt yok. Yukarıdan hızlıca ekleyebilirsiniz.</Text>
              ) : (
                logs.map((log, index) => {
                  const isIntake = log.category === 'intake';
                  return (
                    <View
                      key={log.id}
                      style={[styles.logRow, index !== logs.length - 1 && styles.logBorder]}
                    >
                      <View
                        style={[
                          styles.logIndicator,
                          { backgroundColor: isIntake ? colors.primaryLight : colors.dangerLight },
                        ]}
                      >
                        <Ionicons
                          name={isIntake ? 'arrow-down' : 'arrow-up'}
                          size={15}
                          color={isIntake ? colors.primary : colors.danger}
                        />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.logTitle}>{log.title}</Text>
                        <Text style={styles.logSub}>
                          {log.portion} • Saat {log.time}
                        </Text>
                      </View>
                      <Text
                        style={[
                          styles.logAmount,
                          { color: isIntake ? colors.primary : colors.danger },
                        ]}
                      >
                        {isIntake ? `+${log.amount}` : `-${log.amount}`} ml
                      </Text>
                      <TouchableOpacity
                        onPress={() => handleIncreaseAmount(log)}
                        style={styles.updateBtn}
                      >
                        <Text style={styles.updateBtnText}>+50</Text>
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => removeLog(log.id)} style={styles.deleteBtn}>
                        <Ionicons name="trash-outline" size={16} color={colors.textMuted} />
                      </TouchableOpacity>
                    </View>
                  );
                })
              )}
            </Card>
          </>
        )}

        {activeTab === 'care' && (
          <>
            {patient.homeCareGuides.map((guide) => {
              const isExpanded = expandedCareId === guide.id;
              return (
                <Card key={guide.id} style={styles.careCard}>
                  <TouchableOpacity
                    style={styles.careHeaderRow}
                    onPress={() => setExpandedCareId(isExpanded ? null : guide.id)}
                  >
                    <View style={styles.careIconWrap}>
                      <Ionicons name={guide.icon} size={22} color={colors.primary} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.careTitle}>{guide.title}</Text>
                      <Text style={styles.careSubtitle}>{guide.subtitle}</Text>
                    </View>
                    <Ionicons name={isExpanded ? 'chevron-up' : 'chevron-down'} size={20} color={colors.textMuted} />
                  </TouchableOpacity>

                  {isExpanded && (
                    <View style={styles.careBody}>
                      <Text style={styles.stepsHeader}>Uygulama Adımları:</Text>
                      {guide.steps.map((step, idx) => (
                        <View key={idx} style={styles.stepRow}>
                          <View style={styles.stepNumberCircle}>
                            <Text style={styles.stepNumberText}>{idx + 1}</Text>
                          </View>
                          <Text style={styles.stepText}>{step}</Text>
                        </View>
                      ))}
                    </View>
                  )}
                </Card>
              );
            })}
          </>
        )}

        {activeTab === 'diet' && (
          <Card>
            <SectionTitle icon="nutrition-outline" title="Onkoloji (Nötropenik) Beslenme Planı" />
            <Text style={styles.dietSummary}>{patient.diet.summary}</Text>
            <Text style={styles.dietSubHeader}>Güvenle Tüketilebilecek Besinler</Text>
            {patient.diet.recommended.map((food, i) => (
              <DietFoodItem key={`rec-${i}`} text={food} type="recommended" />
            ))}
            <Text style={[styles.dietSubHeader, { marginTop: spacing.sm }]}>
              Kesinlikle Kaçınılması Gerekenler
            </Text>
            {patient.diet.avoid.map((food, i) => (
              <DietFoodItem key={`avoid-${i}`} text={food} type="avoid" />
            ))}
          </Card>
        )}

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
  formError: { color: colors.danger, fontSize: 12.5, fontWeight: '600', marginBottom: 8 },
  typeSwitchRow: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  typeSwitchBtn: { flex: 1, paddingVertical: 8, borderRadius: radius.sm, backgroundColor: colors.background, alignItems: 'center' },
  typeSwitchIntakeActive: { backgroundColor: colors.primary },
  typeSwitchOutputActive: { backgroundColor: colors.danger },
  typeSwitchText: { fontSize: 12, fontWeight: '700', color: colors.textMuted },
  input: { backgroundColor: colors.background, borderRadius: radius.sm, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13, color: colors.text, borderWidth: 1, borderColor: colors.border, marginBottom: 8 },
  inputRow: { flexDirection: 'row' },
  saveBtn: { flexDirection: 'row', backgroundColor: colors.accent, borderRadius: radius.sm, paddingVertical: 11, alignItems: 'center', justifyContent: 'center', marginTop: 4 },
  saveBtnText: { color: colors.white, fontSize: 13.5, fontWeight: '700', marginLeft: 6 },
  emptyText: { fontSize: 13, color: colors.textMuted, textAlign: 'center', paddingVertical: spacing.md },
  logRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10 },
  logBorder: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  logIndicator: { width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  logTitle: { fontSize: 13.5, fontWeight: '700', color: colors.text },
  logSub: { fontSize: 11.5, color: colors.textMuted, marginTop: 1 },
  logAmount: { fontSize: 13.5, fontWeight: '800', marginRight: 6 },
  updateBtn: { backgroundColor: colors.primaryLight, paddingHorizontal: 7, paddingVertical: 4, borderRadius: 6, marginRight: 6 },
  updateBtnText: { fontSize: 11, fontWeight: '700', color: colors.primary },
  deleteBtn: { padding: 4 },
  careCard: { padding: spacing.md },
  careHeaderRow: { flexDirection: 'row', alignItems: 'center' },
  careIconWrap: { width: 44, height: 44, borderRadius: 12, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  careTitle: { fontSize: 15, fontWeight: '800', color: colors.text },
  careSubtitle: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  careBody: { marginTop: spacing.md, paddingTop: spacing.md, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  stepsHeader: { fontSize: 13.5, fontWeight: '800', color: colors.text, marginBottom: 8 },
  stepRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 10 },
  stepNumberCircle: { width: 22, height: 22, borderRadius: 11, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center', marginRight: 10, marginTop: 1 },
  stepNumberText: { fontSize: 11.5, fontWeight: '800', color: colors.primary },
  stepText: { flex: 1, fontSize: 13, color: colors.text, lineHeight: 19 },
  dietSummary: { fontSize: 12.5, color: colors.textMuted, marginBottom: spacing.sm, lineHeight: 18 },
  dietSubHeader: { fontSize: 13, fontWeight: '700', color: colors.text, marginBottom: spacing.xs + 2 },
});