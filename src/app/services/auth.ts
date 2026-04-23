import { Injectable, signal } from '@angular/core';
import {
  Auth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut
} from 'firebase/auth';
import {
  Firestore,
  doc,
  setDoc,
  getDoc
} from 'firebase/firestore';
import { inject } from '@angular/core';
import { Auth as AngularAuth } from '@angular/fire/auth';
import { Firestore as AngularFirestore } from '@angular/fire/firestore';
import { Router } from '@angular/router';
import { User } from '../models/user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private auth = inject(AngularAuth);
  private firestore = inject(AngularFirestore);
  private router = inject(Router);

  currentUser = signal<User | null>(null);

  async register(email: string, password: string, displayName: string) {
    try {
      const credential = await createUserWithEmailAndPassword(
        this.auth as any, email, password
      );
      const user: User = {
        uid: credential.user.uid,
        email,
        displayName,
        budgetGoal: 0,
        createdAt: new Date()
      };
      await setDoc(
        doc(this.firestore as any, 'users', credential.user.uid),
        user
      );
      this.currentUser.set(user);
      this.router.navigate(['/dashboard']);
    } catch (error: any) {
      console.error('Registration error code:', error.code);
      console.error('Registration error message:', error.message);
      throw error;
    }
  }

  async login(email: string, password: string) {
    const credential = await signInWithEmailAndPassword(
      this.auth as any, email, password
    );
    const userDoc = await getDoc(
      doc(this.firestore as any, 'users', credential.user.uid)
    );
    if (userDoc.exists()) {
      this.currentUser.set(userDoc.data() as User);
    }
    this.router.navigate(['/dashboard']);
  }

  async logout() {
    await signOut(this.auth as any);
    this.currentUser.set(null);
    this.router.navigate(['/login']);
  }

  async loadCurrentUser() {
    return new Promise<void>((resolve) => {
      (this.auth as any).onAuthStateChanged(async (firebaseUser: any) => {
        if (firebaseUser) {
          const userDoc = await getDoc(
            doc(this.firestore as any, 'users', firebaseUser.uid)
          );
          if (userDoc.exists()) {
            this.currentUser.set(userDoc.data() as User);
          }
        } else {
          this.currentUser.set(null);
        }
        resolve();
      });
    });
  }
}