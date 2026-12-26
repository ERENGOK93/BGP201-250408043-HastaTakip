import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Card from './Card';
import { colors, spacing } from '../constants/theme';
import { patient } from '../data/patientData';

export default function HomeCareSection() {
  const [expandedCareId, setExpandedCareId] = useState<string | null>('stoma');

  return (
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
              <Ionicons
                name={isExpanded ? 'chevron-up' : 'chevron-down'}
                size={20}
                color={colors.textMuted}
              />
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
  );
}

const styles = StyleSheet.create({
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
});