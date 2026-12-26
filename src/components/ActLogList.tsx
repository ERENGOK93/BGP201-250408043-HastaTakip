import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Card from './Card';
import SectionTitle from './SectionTitle';
import { colors, spacing } from '../constants/theme';
import type { ActLog } from '../types';

interface ActLogListProps {
  logs: ActLog[];
  loading: boolean;
  error: string | null;
  onIncrease: (log: ActLog) => void;
  onRemove: (id: string) => void;
}

export default function ActLogList({
  logs,
  loading,
  error,
  onIncrease,
  onRemove,
}: ActLogListProps) {
  return (
    <Card>
      <SectionTitle icon="list-outline" title="Bugünkü AÇT Kayıt Çizelgesi" />
      {loading ? (
        <ActivityIndicator size="small" color={colors.primary} style={{ padding: spacing.md }} />
      ) : error ? (
        <Text style={styles.errorText}>{error}</Text>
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
              <TouchableOpacity onPress={() => onIncrease(log)} style={styles.updateBtn}>
                <Text style={styles.updateBtnText}>+50</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => onRemove(log.id)} style={styles.deleteBtn}>
                <Ionicons name="trash-outline" size={16} color={colors.textMuted} />
              </TouchableOpacity>
            </View>
          );
        })
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  errorText: { color: colors.danger, fontSize: 12.5, fontWeight: '600', marginBottom: 8 },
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
});