import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatDividerModule } from '@angular/material/divider';
import { CategoryService } from '../../services/category';
import { TransactionService } from '../../services/transaction';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-budget',
  imports: [
    CurrencyPipe,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressBarModule,
    MatDividerModule
  ],
  templateUrl: './budget.html',
  styleUrl: './budget.css'
})
export class BudgetComponent implements OnInit {
  categoryService = inject(CategoryService);
  transactionService = inject(TransactionService);
  authService = inject(AuthService);

  editingCategory = signal<string | null>(null);
  newBudget = signal(0);

  budgetSummary = computed(() => {
    const now = new Date();
    return this.categoryService.categories().map(cat => {
      const spent = this.transactionService.transactions()
        .filter(t =>
          t.type === 'expense' &&
          t.category === cat.name &&
          new Date(t.date).getMonth() === now.getMonth() &&
          new Date(t.date).getFullYear() === now.getFullYear()
        )
        .reduce((sum, t) => sum + t.amount, 0);

      const budget = cat.budget || 0;
      const percentage = budget > 0 ? (spent / budget) * 100 : 0;
      const status = percentage >= 100 ? 'over' : percentage >= 80 ? 'warning' : 'good';

      return {
        ...cat,
        spent,
        budget,
        percentage: Math.min(percentage, 100),
        status
      };
    });
  });

  totalBudget = computed(() =>
    this.categoryService.categories()
      .reduce((sum, cat) => sum + (cat.budget || 0), 0)
  );

  totalSpent = computed(() => {
    const now = new Date();
    return this.transactionService.transactions()
      .filter(t =>
        t.type === 'expense' &&
        new Date(t.date).getMonth() === now.getMonth() &&
        new Date(t.date).getFullYear() === now.getFullYear()
      )
      .reduce((sum, t) => sum + t.amount, 0);
  });

  startEditing(categoryName: string, currentBudget: number) {
    this.editingCategory.set(categoryName);
    this.newBudget.set(currentBudget);
  }

  async saveBudget(categoryId: string | undefined) {
    if (!categoryId) return;
    await this.categoryService.updateCategory(categoryId, {
      budget: this.newBudget()
    });
    this.editingCategory.set(null);
  }

  cancelEditing() {
    this.editingCategory.set(null);
  }

  ngOnInit() {
    this.categoryService.loadCategories();
    this.transactionService.loadTransactions();
  }
}