import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDividerModule } from '@angular/material/divider';
import { TransactionService } from '../../services/transaction';
import { CategoryService } from '../../services/category';

@Component({
  selector: 'app-transaction-list',
  imports: [
    CurrencyPipe,
    DatePipe,
    RouterLink,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDividerModule
  ],
  templateUrl: './transaction-list.html',
  styleUrl: './transaction-list.css'
})
export class TransactionListComponent implements OnInit {
  transactionService = inject(TransactionService);
  categoryService = inject(CategoryService);

  filterCategory = signal('');
  filterType = signal('');
  filterMinAmount = signal<number | null>(null);
  filterMaxAmount = signal<number | null>(null);
  searchText = signal('');

  filteredTransactions = computed(() => {
    return this.transactionService.transactions().filter(t => {
      if (this.filterCategory() && t.category !== this.filterCategory()) return false;
      if (this.filterType() && t.type !== this.filterType()) return false;
      if (this.filterMinAmount() && t.amount < this.filterMinAmount()!) return false;
      if (this.filterMaxAmount() && t.amount > this.filterMaxAmount()!) return false;
      if (this.searchText() &&
        !t.notes.toLowerCase().includes(this.searchText().toLowerCase()) &&
        !t.category.toLowerCase().includes(this.searchText().toLowerCase())
      ) return false;
      return true;
    });
  });

  async onDelete(id: string) {
    if (confirm('Are you sure you want to delete this transaction?')) {
      await this.transactionService.deleteTransaction(id);
    }
  }

  clearFilters() {
    this.filterCategory.set('');
    this.filterType.set('');
    this.filterMinAmount.set(null);
    this.filterMaxAmount.set(null);
    this.searchText.set('');
  }

  ngOnInit() {
    this.transactionService.loadTransactions();
    this.categoryService.loadCategories();
  }
}