import { Component, inject, signal, OnInit } from '@angular/core';
import { RouterLink, Router, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { TransactionService } from '../../services/transaction';
import { CategoryService } from '../../services/category';
import { TransactionType } from '../../models/transaction';

@Component({
  selector: 'app-edit-transaction',
  imports: [
    RouterLink,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule
  ],
  templateUrl: './edit-transaction.html',
  styleUrl: './edit-transaction.css'
})
export class EditTransactionComponent implements OnInit {
  transactionService = inject(TransactionService);
  categoryService = inject(CategoryService);
  router = inject(Router);
  route = inject(ActivatedRoute);

  id = '';
  amount = signal(0);
  category = signal('Food');
  date = signal(new Date());
  notes = signal('');
  type = signal<TransactionType>('expense');
  errorMessage = signal('');
  isLoading = signal(false);

  ngOnInit() {
    this.categoryService.loadCategories();
    this.id = this.route.snapshot.paramMap.get('id') ?? '';
    const transaction = this.transactionService.getTransactionById(this.id);
    if (transaction) {
      this.amount.set(transaction.amount);
      this.category.set(transaction.category);
      this.date.set(new Date(transaction.date));
      this.notes.set(transaction.notes);
      this.type.set(transaction.type);
    }
  }

  async onSubmit() {
    if (!this.amount() || this.amount() <= 0) {
      this.errorMessage.set('Please enter a valid amount');
      return;
    }
    if (!this.category()) {
      this.errorMessage.set('Please select a category');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');

    try {
      await this.transactionService.updateTransaction(this.id, {
        amount: this.amount(),
        category: this.category(),
        date: this.date(),
        notes: this.notes(),
        type: this.type()
      });
      this.router.navigate(['/transactions']);
    } catch (error) {
      this.errorMessage.set('Failed to update transaction. Please try again.');
    } finally {
      this.isLoading.set(false);
    }
  }
}