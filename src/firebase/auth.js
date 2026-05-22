// Google autentifikācija
import { GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";
import { auth } from "./config";

const provider = new GoogleAuthProvider();

// Ielogoties ar Google
export const googleLogin = async () => {
  try {
    const result = await signInWithPopup(auth, provider);
    return result.user;
  } catch (error) {
    console.error("Kļūda ielogojoties:", error);
  }
};

// Izlogoties
export const logout = async () => {
  try {
    await signOut(auth);
  } catch (error) {
    console.error("Kļūda izlogojoties:", error);
  }
};