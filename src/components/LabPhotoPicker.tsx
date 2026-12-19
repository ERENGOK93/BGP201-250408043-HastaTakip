import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { colors, spacing, radius } from '../constants/theme';

export default function LabPhotoPicker() {
  const [photoUri, setPhotoUri] = useState<string | null>(null);

  const handleTakePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Kamera İzni Gerekli',
        'Tahlil veya reçete fotoğrafı çekebilmek için telefon ayarlarından kamera izni vermelisiniz.'
      );
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.7,
    });

    if (!result.canceled && result.assets.length > 0) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const handlePickFromGallery = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Galeri İzni Gerekli',
        'Tahlil belgesi seçebilmek için telefon ayarlarından galeri izni vermelisiniz.'
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.7,
    });

    if (!result.canceled && result.assets.length > 0) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Ionicons name="document-attach-outline" size={18} color={colors.primary} />
        <Text style={styles.title}>Tahlil / Reçete Fotoğrafı Ekle</Text>
      </View>

      <View style={styles.btnRow}>
        <TouchableOpacity style={styles.actionBtn} onPress={handleTakePhoto}>
          <Ionicons name="camera-outline" size={18} color={colors.primary} />
          <Text style={styles.actionText}>Kamera</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionBtn} onPress={handlePickFromGallery}>
          <Ionicons name="images-outline" size={18} color={colors.primary} />
          <Text style={styles.actionText}>Galeriden Seç</Text>
        </TouchableOpacity>
      </View>

      {photoUri ? (
        <View style={styles.previewBox}>
          <Image source={{ uri: photoUri }} style={styles.previewImage} resizeMode="cover" />
          <TouchableOpacity style={styles.removeBtn} onPress={() => setPhotoUri(null)}>
            <Ionicons name="trash-outline" size={16} color={colors.danger} />
            <Text style={styles.removeText}>Fotoğrafı Kaldır</Text>
          </TouchableOpacity>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm },
  title: { fontSize: 14, fontWeight: '700', color: colors.text, marginLeft: 6 },
  btnRow: { flexDirection: 'row', gap: spacing.sm },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryLight,
    paddingVertical: 10,
    borderRadius: radius.sm,
    gap: 6,
  },
  actionText: { fontSize: 13, fontWeight: '600', color: colors.primary },
  previewBox: { marginTop: spacing.md, alignItems: 'center' },
  previewImage: { width: '100%', height: 180, borderRadius: radius.sm },
  removeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xs,
    paddingVertical: 6,
    gap: 4,
  },
  removeText: { fontSize: 12, fontWeight: '600', color: colors.danger },
});