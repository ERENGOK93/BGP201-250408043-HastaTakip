import React from 'react';
import { Text, StyleSheet } from 'react-native';
import Card from './Card';
import SectionTitle from './SectionTitle';
import DietFoodItem from './DietFoodItem';
import { colors, spacing } from '../constants/theme';
import { patient } from '../data/patientData';

export default function DietSection() {
  return (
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
  );
}

const styles = StyleSheet.create({
  dietSummary: { fontSize: 12.5, color: colors.textMuted, marginBottom: spacing.sm, lineHeight: 18 },
  dietSubHeader: { fontSize: 13, fontWeight: '700', color: colors.text, marginBottom: spacing.xs + 2 },
});