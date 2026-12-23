import { getApps, initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import { LocalAuthUser } from './localStore';

const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export async function signInWithGooglePopup(): Promise<LocalAuthUser> {
  const credential = await signInWithPopup(auth, googleProvider);
  const user = credential.user;
  return {
    uid: user.uid,
    email: user.email,
    phoneNumber: user.phoneNumber,
    displayName: user.displayName,
  };
}

export async function signOutGoogleAuth(): Promise<void> {
  try {
    await signOut(auth);
  } catch {
    // Ignore when session was created purely via local Phone OTP or Quick Sign In
  }
}
