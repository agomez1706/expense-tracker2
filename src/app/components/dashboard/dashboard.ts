import { Component, inject, OnInit, computed } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { AuthService } from '../../services/auth';
import { TransactionService } from '../../services/transaction';
import { CategoryService } from '../../services/category';

@Component({
  selector: 'app-dashboard',
  imports: [
    CurrencyPipe,
    DatePipe,
    RouterLink,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatDividerModule
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class DashboardComponent implements OnInit {
  authService = inject(AuthService);
  transactionService = inject(TransactionService);
  categoryService = inject(CategoryService);

  totalIncome = computed(() =>
    this.transactionService.transactions()
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0)
  );

  totalExpenses = computed(() =>
    this.transactionService.transactions()
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0)
  );

  balance = computed(() => this.totalIncome() - this.totalExpenses());

  recentTransactions = computed(() =>
    this.transactionService.transactions()
      .slice()
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5)
  );

  monthlyExpenses = computed(() => {
    const now = new Date();
    return this.transactionService.transactions()
      .filter(t => {
        const date = new Date(t.date);
        return t.type === 'expense' &&
          date.getMonth() === now.getMonth() &&
          date.getFullYear() === now.getFullYear();
      })
      .reduce((sum, t) => sum + t.amount, 0);
  });

  categorySpending = computed(() => {
    const spending: Record<string, number> = {};
    this.transactionService.transactions()
      .filter(t => t.type === 'expense')
      .forEach(t => {
        spending[t.category] = (spending[t.category] || 0) + t.amount;
      });
    return Object.entries(spending)
      .map(([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5) as {category: string, amount: number}[];
  });

  ngOnInit() {
    this.transactionService.loadTransactions();
    this.categoryService.loadCategories();
  }
}