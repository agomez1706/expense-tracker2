import { Injectable, inject, signal } from '@angular/core';
import { Firestore as AngularFirestore } from '@angular/fire/firestore';
import { collectionData } from '@angular/fire/firestore';
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where
} from 'firebase/firestore';
import { Category } from '../models/category';
import { AuthService } from './auth';

@Injectable({ providedIn: 'root' })
export class CategoryService {
  private firestore = inject(AngularFirestore);
  private authService = inject(AuthService);

  predefinedCategories: Category[] = [
    { name: 'Food', icon: '🍔', color: '#FF5722', budget: 0, userId: '' },
    { name: 'Rent', icon: '🏠', color: '#2196F3', budget: 0, userId: '' },
    { name: 'Travel', icon: '✈️', color: '#4CAF50', budget: 0, userId: '' },
    { name: 'Shopping', icon: '🛍️', color: '#E91E63', budget: 0, userId: '' },
    { name: 'Utilities', icon: '💡', color: '#FF9800', budget: 0, userId: '' },
    { name: 'Health', icon: '🏥', color: '#9C27B0', budget: 0, userId: '' },
    { name: 'Entertainment', icon: '🎬', color: '#00BCD4', budget: 0, userId: '' },
    { name: 'Salary', icon: '💰', color: '#8BC34A', budget: 0, userId: '' },
  ];

  categories = signal<Category[]>(this.predefinedCategories);

  loadCategories() {
    const uid = this.authService.currentUser()?.uid;
    if (!uid) {
      this.categories.set(this.predefinedCategories);
      return;
    }

    const ref = collection(this.firestore as any, 'categories');
    const q = query(ref, where('userId', '==', uid));
    collectionData(q, { idField: 'id' }).subscribe((data) => {
      this.categories.set([
        ...this.predefinedCategories,
        ...(data as Category[])
      ]);
    });
  }

  async addCategory(category: Omit<Category, 'id'>) {
    const ref = collection(this.firestore as any, 'categories');
    await addDoc(ref, category);
  }

  async updateCategory(id: string, category: Partial<Category>) {
    const ref = doc(this.firestore as any, 'categories', id);
    await updateDoc(ref, category);
  }

  async deleteCategory(id: string) {
    const ref = doc(this.firestore as any, 'categories', id);
    await deleteDoc(ref);
  }
}