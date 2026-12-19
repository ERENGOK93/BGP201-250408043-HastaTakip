import type { ProfileSectionKey } from '../types';

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type HomeStackParamList = {
  HomeMain: undefined;
  SurgeryPrep: undefined;
  TreatmentPrep: { treatmentId?: string };
};

export type ProfileStackParamList = {
  ProfileMain: undefined;
  ProfileDetail: { section: ProfileSectionKey; title: string };
};

export type MainTabParamList = {
  AnaSayfa: undefined;
  Saglik: undefined;
  Tahliller: undefined;
  Profil: undefined;
};