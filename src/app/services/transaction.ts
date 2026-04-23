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
import { Transaction } from '../models/transaction';
import { AuthService } from './auth';

@Injectable({ providedIn: 'root' })
export class TransactionService {
  private firestore = inject(AngularFirestore);
  private authService = inject(AuthService);

  transactions = signal<Transaction[]>([]);

  loadTransactions() {
    const uid = this.authService.currentUser()?.uid;
    if (!uid) return;

    const ref = collection(this.firestore as any, 'transactions');
    const q = query(ref, where('userId', '==', uid));
    collectionData(q, { idField: 'id' }).subscribe((data) => {
      const transactions = (data as any[]).map(t => ({
        ...t,
        date: t.date?.toDate ? t.date.toDate() : new Date(t.date)
      }));
      this.transactions.set(transactions as Transaction[]);
    });
  }

  async addTransaction(transaction: Omit<Transaction, 'id'>) {
    const ref = collection(this.firestore as any, 'transactions');
    await addDoc(ref, {
      ...transaction,
      date: transaction.date
    });
  }

  async updateTransaction(id: string, transaction: Partial<Transaction>) {
    const ref = doc(this.firestore as any, 'transactions', id);
    await updateDoc(ref, { ...transaction });
  }

  async deleteTransaction(id: string) {
    const ref = doc(this.firestore as any, 'transactions', id);
    await deleteDoc(ref);
  }

  getTransactionById(id: string): Transaction | undefined {
    return this.transactions().find(t => t.id === id);
  }

  filterTransactions(
    startDate?: Date,
    endDate?: Date,
    category?: string,
    minAmount?: number,
    maxAmount?: number
  ): Transaction[] {
    return this.transactions().filter(t => {
      const date = new Date(t.date);
      if (startDate && date < startDate) return false;
      if (endDate && date > endDate) return false;
      if (category && t.category !== category) return false;
      if (minAmount && t.amount < minAmount) return false;
      if (maxAmount && t.amount > maxAmount) return false;
      return true;
    });
  }
}