import { initializeApp } from "firebase/app";
import { getAuth, signInAnonymously, onAuthStateChanged, User as FirebaseUser } from "firebase/auth";
import { getFirestore, doc, getDoc, setDoc, updateDoc, Firestore, collection, onSnapshot } from "firebase/firestore";
import firebaseConfig from "../../firebase-applet-config.json";

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

// Check if Config is actual or placeholder
export const isFirebaseConfigured = !!(firebaseConfig && firebaseConfig.apiKey && firebaseConfig.apiKey.length > 5);

let app: any = null;
export let db: Firestore | null = null;
export let auth: any = null;

if (isFirebaseConfigured) {
  try {
    app = initializeApp(firebaseConfig);
    db = getFirestore(app);
    auth = getAuth(app);
  } catch (error) {
    console.error("Failed to initialize Firebase:", error);
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const currentAuth = auth;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: currentAuth?.currentUser?.uid || null,
      email: currentAuth?.currentUser?.email || null,
      emailVerified: currentAuth?.currentUser?.emailVerified || null,
      isAnonymous: currentAuth?.currentUser?.isAnonymous || null,
      tenantId: currentAuth?.currentUser?.tenantId || null,
      providerInfo: currentAuth?.currentUser?.providerData?.map((provider: any) => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error("Firestore Error: ", JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Help with automatic credential tracking in Firebase with robust fallback
export async function authenticateAnonymously(username?: string): Promise<string | null> {
  if (!isFirebaseConfigured) return null;
  
  // Try Firebase authentication first
  if (auth) {
    try {
      const cred = await signInAnonymously(auth);
      return cred.user.uid;
    } catch (err) {
      console.warn(
        "Failed to sign in anonymously (Anonymous Auth provider might be disabled in Firebase Console). Falling back to persistent local identifier.", 
        err
      );
    }
  }

  // Fallback: Generate a persistent unique local-provider tracking ID isolated per username
  const cleanName = (username || "guest").replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
  const userStorageKey = `dungeon_academy_fallback_uid_${cleanName}`;
  let fallbackId = localStorage.getItem(userStorageKey);
  if (!fallbackId) {
    const randomHex = Array.from({length: 8}, () => Math.floor(Math.random()*16).toString(16)).join('');
    fallbackId = `local-${cleanName || "scribe"}-${randomHex}`;
    localStorage.setItem(userStorageKey, fallbackId);
  }
  return fallbackId;
}

// Primary Firestore persistent synchronization
export async function savePlayerStats(
  userId: string, 
  user: any, 
  playerState: any, 
  score: number
): Promise<void> {
  if (!isFirebaseConfigured || !db) return;
  const pathForWrite = `players/${userId}`;
  try {
    const payload = {
      userId,
      username: user?.username || "Apprentice Scribe",
      password: user?.password || "",
      guildClass: user?.guildClass || "Syntax Weaver",
      avatar: user?.avatar || "🔮",
      title: user?.title || "Novice",
      
      level: Number(playerState?.stats?.level ?? 1),
      xp: Number(playerState?.stats?.xp ?? 0),
      gold: Number(playerState?.stats?.gold ?? 0),
      hp: Number(playerState?.stats?.hp ?? 100),
      maxHp: Number(playerState?.stats?.maxHp ?? 100),
      
      unlockedLevels: playerState?.unlockedLevels || [],
      completedLevels: playerState?.completedLevels || [],
      weakAreas: playerState?.weakAreas || playerState?.stats?.weakAreas || [],
      strongAreas: playerState?.strongAreas || playerState?.stats?.strongAreas || [],
      inventory: playerState?.inventory || [],
      badges: playerState?.badges || [],
      courseProgress: playerState?.courseProgress || {},
      
      difficultyMultiplier: Number(playerState?.difficultyMultiplier ?? 1.0),
      score: Number(score ?? 0),
      updatedAt: new Date().toISOString()
    };
    await setDoc(doc(db, "players", userId), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, pathForWrite);
  }
}

// Helper to safely translate flat db payload back to app's nested format
export function reconstructPlayerState(data: any): { playerState: any; score: number } {
  const stats = {
    level: Number(data.level ?? 1),
    xp: Number(data.xp ?? 0),
    hp: Number(data.hp ?? 100),
    maxHp: Number(data.maxHp ?? 100),
    gold: Number(data.gold ?? 0),
    weakAreas: data.weakAreas || [],
    strongAreas: data.strongAreas || []
  };

  const playerState = {
    stats,
    inventory: data.inventory || [],
    badges: data.badges || [],
    unlockedLevels: data.unlockedLevels || [],
    completedLevels: data.completedLevels || [],
    courseProgress: data.courseProgress || {},
    difficultyMultiplier: Number(data.difficultyMultiplier ?? 1.0)
  };

  return {
    playerState,
    score: Number(data.score ?? 0)
  };
}

// Fetch player data
export async function getPlayerStats(userId: string): Promise<any | null> {
  if (!isFirebaseConfigured || !db) return null;
  const pathForGet = `players/${userId}`;
  try {
    const docSnap = await getDoc(doc(db, "players", userId));
    if (docSnap.exists()) {
      return docSnap.data();
    }
    return null;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, pathForGet);
  }
}

// Subscribe to real-time player states & live rankings of authenticated scribes
export function subscribeToPlayers(callback: (players: any[]) => void): () => void {
  if (!isFirebaseConfigured || !db) {
    return () => {};
  }
  const playersCol = collection(db, "players");
  return onSnapshot(
    playersCol,
    (snapshot) => {
      const playersList: any[] = [];
      snapshot.forEach((docSnap) => {
        if (docSnap.exists()) {
          playersList.push(docSnap.data());
        }
      });
      callback(playersList);
    },
    (err) => {
      console.error("Failed to sync players realtime snapshot:", err);
    }
  );
}

