import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

// CONFIGURAÇÃO OFICIAL - FORÇA 360°
const firebaseConfig = {
  apiKey: "AIzaSyAn9oRkzOo3CiQltV5uRhRrJD2AucW-BLE", // SUA CHAVE ATUALIZADA
  authDomain: "forca-360.firebaseapp.com",
  projectId: "forca-360",
  storageBucket: "forca-360.appspot.com",
  messagingSenderId: "34014636191",
  appId: "1:34014636191:web:5848e6587000d6f4325a7a"
};

// 1. Inicializa o Firebase
const app = initializeApp(firebaseConfig);

// 2. Exporta o Banco de Dados (Firestore)
export const db = getFirestore(app);

// 3. Exporta a Autenticação
export const auth = getAuth(app);

// 4. CONFIGURAÇÃO GOOGLE AUTH (REGRA DA SPEC)
const googleProvider = new GoogleAuthProvider();

// Força o seletor de contas para você alternar entre Admin e Técnico
googleProvider.setCustomParameters({
  prompt: 'select_account' 
});

export { googleProvider };