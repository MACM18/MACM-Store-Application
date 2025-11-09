import { auth, db } from "@/lib/firebase";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser,
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { User, UserRole, Permission } from "@/types";

export class AuthService {
  static async signIn(email: string, password: string): Promise<User | null> {
    try {
      const credential = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );
      const userDoc = await this.getUserData(credential.user.uid);
      return userDoc;
    } catch (error) {
      console.error("Sign in error:", error);
      throw error;
    }
  }

  static async signUp(
    email: string,
    password: string,
    userData: Partial<User>
  ): Promise<User | null> {
    try {
      const credential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
      const user: User = {
        uid: credential.user.uid,
        email: credential.user.email!,
        displayName: userData.displayName || "",
        photoURL: userData.photoURL || "",
        role: (userData.role as any) || "staff",
        permissions: userData.permissions || [],
        createdAt: new Date(),
        updatedAt: new Date(),
        isActive: true,
        storeId: userData.storeId,
        onboardingCompleted: false,
      };

      await setDoc(doc(db, "users", user.uid), user);
      return user;
    } catch (error) {
      console.error("Sign up error:", error);
      throw error;
    }
  }

  static async signOut(): Promise<void> {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Sign out error:", error);
      throw error;
    }
  }

  static async getUserData(uid: string): Promise<User | null> {
    try {
      const userDoc = await getDoc(doc(db, "users", uid));
      if (userDoc.exists()) {
        return userDoc.data() as User;
      }
      return null;
    } catch (error) {
      console.error("Get user data error:", error);
      return null;
    }
  }

  static onAuthStateChange(callback: (user: User | null) => void) {
    return onAuthStateChanged(
      auth,
      async (firebaseUser: FirebaseUser | null) => {
        if (firebaseUser) {
          const userData = await this.getUserData(firebaseUser.uid);
          callback(userData);
        } else {
          callback(null);
        }
      }
    );
  }

  static hasPermission(user: User | null, permission: Permission): boolean {
    if (!user) return false;
    if (user.role === "admin") return true;
    return user.permissions.includes(permission);
  }

  static canAccess(user: User | null, requiredRole: UserRole): boolean {
    if (!user) return false;

    const roleHierarchy: Record<UserRole | "super_admin", number> = {
      super_admin: 5,
      admin: 4,
      manager: 3,
      cashier: 2,
      staff: 1,
    };

    return (
      (roleHierarchy[user.role as UserRole | "super_admin"] ?? 0) >=
      roleHierarchy[requiredRole]
    );
  }
}
