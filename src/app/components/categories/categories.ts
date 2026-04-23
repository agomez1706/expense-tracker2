import { Component, inject, signal, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDividerModule } from '@angular/material/divider';
import { MatDialogModule } from '@angular/material/dialog';
import { CategoryService } from '../../services/category';
import { AuthService } from '../../services/auth';
import { Category } from '../../models/category';

@Component({
  selector: 'app-categories',
  imports: [
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatDividerModule,
    MatDialogModule
  ],
  templateUrl: './categories.html',
  styleUrl: './categories.css'
})
export class CategoriesComponent implements OnInit {
  categoryService = inject(CategoryService);
  authService = inject(AuthService);

  showAddForm = signal(false);
  name = signal('');
  icon = signal('🏷️');
  color = signal('#607d8b');
  budget = signal(0);
  errorMessage = signal('');

  async onAddCategory() {
    if (!this.name()) {
      this.errorMessage.set('Please enter a category name');
      return;
    }

    try {
      await this.categoryService.addCategory({
        userId: this.authService.currentUser()!.uid,
        name: this.name(),
        icon: this.icon(),
        color: this.color(),
        budget: this.budget()
      });
      this.name.set('');
      this.icon.set('🏷️');
      this.color.set('#607d8b');
      this.budget.set(0);
      this.showAddForm.set(false);
      this.errorMessage.set('');
    } catch (error) {
      this.errorMessage.set('Failed to add category. Please try again.');
    }
  }

  async onDeleteCategory(id: string) {
    if (confirm('Are you sure you want to delete this category?')) {
      await this.categoryService.deleteCategory(id);
    }
  }

  ngOnInit() {
    this.categoryService.loadCategories();
  }
}