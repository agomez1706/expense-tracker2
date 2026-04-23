import { Component, inject, signal, OnInit } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDividerModule } from '@angular/material/divider';
import { AuthService } from '../../services/auth';
import { TransactionService } from '../../services/transaction';
import { Firestore as AngularFirestore } from '@angular/fire/firestore';
import { doc, updateDoc } from 'firebase/firestore';

@Component({
  selector: 'app-profile',
  imports: [
    CurrencyPipe,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatDividerModule
  ],
  templateUrl: './profile.html',
  styleUrl: './profile.css'
})
export class ProfileComponent implements OnInit {
  authService = inject(AuthService);
  transactionService = inject(TransactionService);
  firestore = inject(AngularFirestore);
  displayName = signal('');
  budgetGoal = signal(0);
  isEditing = signal(false);
  isSaving = signal(false);
  successMessage = signal('');
  errorMessage = signal('');

  ngOnInit() {
    this.transactionService.loadTransactions();
    const user = this.authService.currentUser();
    if (user) {
      this.displayName.set(user.displayName);
      this.budgetGoal.set(user.budgetGoal);
    }
  }

  startEditing() {
    this.isEditing.set(true);
    this.successMessage.set('');
    this.errorMessage.set('');
  }

  cancelEditing() {
    const user = this.authService.currentUser();
    if (user) {
      this.displayName.set(user.displayName);
      this.budgetGoal.set(user.budgetGoal);
    }
    this.isEditing.set(false);
  }

  async saveProfile() {
    if (!this.displayName()) {
      this.errorMessage.set('Display name cannot be empty');
      return;
    }

    this.isSaving.set(true);
    this.errorMessage.set('');

    try {
      const uid = this.authService.currentUser()!.uid;
      await updateDoc(doc(this.firestore, 'users', uid), {
        displayName: this.displayName(),
        budgetGoal: this.budgetGoal()
      });

      this.authService.currentUser.update(user =>
        user ? { ...user,
          displayName: this.displayName(),
          budgetGoal: this.budgetGoal()
        } : null
      );

      this.successMessage.set('Profile updated successfully!');
      this.isEditing.set(false);
    } catch (error) {
      this.errorMessage.set('Failed to update profile. Please try again.');
    } finally {
      this.isSaving.set(false);
    }
  }

  getTotalTransactions() {
    return this.transactionService.transactions().length;
  }

  getTotalIncome() {
    return this.transactionService.transactions()
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
  }

  getTotalExpenses() {
    return this.transactionService.transactions()
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
  }
}