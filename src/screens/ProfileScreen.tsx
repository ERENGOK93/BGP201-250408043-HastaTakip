import React from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity, Text, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { ProfileStackParamList } from '../navigation/types';
import type { ProfileSectionKey } from '../types';
import MenuButton from '../components/MenuButton';
import ProfileHeader from '../components/ProfileHeader';
import { useAuth } from '../context/AuthContext';
import { colors, spacing, radius } from '../constants/theme';
import { patient } from '../data/patientData';

type Props = NativeStackScreenProps<ProfileStackParamList, 'ProfileMain'>;

export default function ProfileScreen({ navigation }: Props) {
  const { user, logout } = useAuth();
  const go = (section: ProfileSectionKey, title: string) =>
    navigation.navigate('ProfileDetail', { section, title });

  const handleLogout = () => {
    Alert.alert('Çıkış Yap', 'Hesabınızdan çıkış yapmak istiyor musunuz?', [
      { text: 'İptal', style: 'cancel' },
      { text: 'Çıkış Yap', style: 'destructive', onPress: () => logout() },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <ProfileHeader
          name={patient.name}
          age={patient.age}
          bloodType={patient.bloodType}
          diagnosis={patient.diagnosis}
        />

        {user?.email ? <Text style={styles.emailText}>Hesap: {user.email}</Text> : null}

        <MenuButton
          icon="alert-circle-outline"
          accentColor={colors.danger}
          title="Alerjiler ve Acil Durum"
          subtitle={`${patient.allergies.length} alerji kaydı • Acil durum yakını`}
          onPress={() => go('emergency', 'Alerjiler ve Acil Durum')}
        />
        <MenuButton
          icon="body-outline"
          accentColor={colors.primary}
          title="Onkolojik Ölçümler & Port Durumu"
          subtitle={`${patient.physicalMetrics.height} • ${patient.physicalMetrics.weight} • Port Takılı`}
          onPress={() => go('physicalMetrics', 'Onkolojik Ölçümler & Port')}
        />
        <MenuButton
          icon="people-outline"
          title="Onkoloji Bakım Ekibi"
          subtitle="Tıbbi Onkolog ve Onkoloji Hemşireniz"
          onPress={() => go('careTeam', 'Onkoloji Bakım Ekibi')}
        />
        <MenuButton
          icon="business-outline"
          title="Tedavi Merkezi Bilgisi"
          subtitle={patient.currentHospital}
          onPress={() => go('hospital', 'Tedavi Merkezi Bilgisi')}
        />
        <MenuButton
          icon="time-outline"
          title="Onkoloji Geçmişi & Merkezler"
          subtitle={`${patient.hospitalHistory.length} kayıt`}
          onPress={() => go('hospitalHistory', 'Onkoloji Geçmişi')}
        />
        <MenuButton
          icon="ribbon-outline"
          accentColor={colors.warning}
          title="Tanı ve Eşlik Eden Durumlar"
          subtitle={`${patient.chronicIllnesses.length} kayıt`}
          onPress={() => go('chronic', 'Tanı ve Eşlik Eden Durumlar')}
        />
        <MenuButton
          icon="cut-outline"
          title="Geçirilen Cerrahi & Port İşlemleri"
          subtitle={`${patient.surgeries.length} işlem`}
          onPress={() => go('surgeries', 'Cerrahi & Port İşlemleri')}
        />
        <MenuButton
          icon="medkit-outline"
          accentColor={colors.accent}
          title="Kemoterapi & Destek İlaçları"
          subtitle={`${patient.medications.length} aktif ilaç`}
          onPress={() => go('medications', 'Kemoterapi & Destek İlaçları')}
        />

        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={18} color={colors.danger} />
          <Text style={styles.logoutText}>Çıkış Yap</Text>
        </TouchableOpacity>

        <View style={{ height: spacing.xl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { padding: spacing.md },
  emailText: { fontSize: 12, color: colors.textMuted, textAlign: 'center', marginBottom: spacing.md },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.dangerLight,
    paddingVertical: 13,
    borderRadius: radius.md,
    marginTop: spacing.sm,
  },
  logoutText: { color: colors.danger, fontSize: 14, fontWeight: '700', marginLeft: 6 },
});