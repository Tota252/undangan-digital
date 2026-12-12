import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

export const firebaseConfig = {
  apiKey: 'AIzaSyAYpEGhj1SOpPeI6CHRfDg4r96b9HmB54g',
  authDomain: 'undangan-digital-f9b53.firebaseapp.com',
  projectId: 'undangan-digital-f9b53',
  storageBucket: 'undangan-digital-f9b53.firebasestorage.app',
  messagingSenderId: '931222666980',
  appId: '1:931222666980:web:4c286bd7555f13d4e6b6f1',
};

export const firebaseApp = initializeApp(firebaseConfig);
export const db = getFirestore(firebaseApp);
export const storage = getStorage(firebaseApp);
