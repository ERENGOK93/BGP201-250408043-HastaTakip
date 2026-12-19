import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from './firebase';
import type { ActCategory, ActLog } from '../types';

const COLLECTION_NAME = 'act_logs';

export async function fetchActLogs(uid: string): Promise<ActLog[]> {
  const q = query(collection(db, COLLECTION_NAME), where('uid', '==', uid));
  const snapshot = await getDocs(q);
  const logs = snapshot.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<ActLog, 'id'>),
  }));
  return logs.sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
}

export async function addActLog(
  uid: string,
  entry: { category: ActCategory; title: string; portion: string; amount: number; time: string }
): Promise<ActLog> {
  const payload = {
    ...entry,
    uid,
    createdAt: Date.now(),
  };
  const docRef = await addDoc(collection(db, COLLECTION_NAME), payload);
  return { id: docRef.id, ...payload };
}

export async function updateActLogAmount(id: string, newAmount: number): Promise<void> {
  const ref = doc(db, COLLECTION_NAME, id);
  await updateDoc(ref, { amount: newAmount });
}

export async function deleteActLog(id: string): Promise<void> {
  const ref = doc(db, COLLECTION_NAME, id);
  await deleteDoc(ref);
}