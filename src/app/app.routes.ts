import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login';
import { RegisterComponent } from './components/register/register';
import { DashboardComponent } from './components/dashboard/dashboard';
import { TransactionListComponent } from './components/transaction-list/transaction-list';
import { AddTransactionComponent } from './components/add-transaction/add-transaction';
import { EditTransactionComponent } from './components/edit-transaction/edit-transaction';
import { CategoriesComponent } from './components/categories/categories';
import { BudgetComponent } from './components/budget/budget';
import { ProfileComponent } from './components/profile/profile';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'transactions', component: TransactionListComponent },
  { path: 'add-transaction', component: AddTransactionComponent },
  { path: 'edit-transaction/:id', component: EditTransactionComponent },
  { path: 'categories', component: CategoriesComponent },
  { path: 'budget', component: BudgetComponent },
  { path: 'profile', component: ProfileComponent },
];