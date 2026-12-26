import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Card from './Card';
import SectionTitle from './SectionTitle';
import { colors, spacing, radius } from '../constants/theme';
import { validateActForm } from '../utils/validation';
import type { ActCategory } from '../types';

interface ActCustomFormProps {
  onSubmit: (data: {
    category: ActCategory;
    title: string;
    portion: string;
    amount: number;
  }) => Promise<void>;
}

export default function ActCustomForm({ onSubmit }: ActCustomFormProps) {
  const [title, setTitle] = useState('');
  const [portion, setPortion] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<ActCategory>('intake');
  const [formError, setFormError] = useState<string | null>(null);

  const handleSave = async () => {
    const err = validateActForm(title, amount);
    if (err) {
      setFormError(err);
      return;
    }
    setFormError(null);
    await onSubmit({
      category,
      title: title.trim(),
      portion: portion.trim() || '1 Porsiyon',
      amount: Number(amount),
    });
    setTitle('');
    setPortion('');
    setAmount('');
  };

  return (
    <Card>
      <SectionTitle icon="create-outline" title="Özel Porsiyon / Miktar Girişi" />
      {formError ? <Text style={styles.formError}>{formError}</Text> : null}
      <View style={styles.typeSwitchRow}>
        <TouchableOpacity
          style={[styles.typeSwitchBtn, category === 'intake' && styles.typeSwitchIntakeActive]}
          onPress={() => setCategory('intake')}
        >
          <Text style={[styles.typeSwitchText, category === 'intake' && { color: colors.white }]}>
            + Aldığı
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.typeSwitchBtn, category === 'output' && styles.typeSwitchOutputActive]}
          onPress={() => setCategory('output')}
        >
          <Text style={[styles.typeSwitchText, category === 'output' && { color: colors.white }]}>
            - Çıkardığı
          </Text>
        </TouchableOpacity>
      </View>

      <TextInput
        style={styles.input}
        placeholder="Ne alındı / çıkarıldı? (Örn: Ihlamur, İdrar)"
        placeholderTextColor={colors.textMuted}
        value={title}
        onChangeText={setTitle}
      />
      <View style={styles.inputRow}>
        <TextInput
          style={[styles.input, { flex: 1, marginRight: 8 }]}
          placeholder="Porsiyon"
          placeholderTextColor={colors.textMuted}
          value={portion}
          onChangeText={setPortion}
        />
        <TextInput
          style={[styles.input, { width: 110 }]}
          placeholder="Miktar (ml)"
          placeholderTextColor={colors.textMuted}
          keyboardType="numeric"
          value={amount}
          onChangeText={setAmount}
        />
      </View>
      <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
        <Ionicons name="checkmark-circle-outline" size={18} color={colors.white} />
        <Text style={styles.saveBtnText}>Kaydı Firestore'a Ekle</Text>
      </TouchableOpacity>
    </Card>
  );
}

const styles = StyleSheet.create({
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
});