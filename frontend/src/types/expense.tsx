import type { Category } from "./category";

export type ExpenseDateRange = 
| "Week" 
| "Month" 
| "Year"
| "All"
| "Custom";

export interface Expense {
    id: string;
    amount: number;
    category: Category;
    date: string;
    dueDate?: string;
    description: string;
    isFixed: boolean;
    isCredit: boolean;
    isPaid: boolean;
    userId: string;
}

export type CreateExpenseRequest = {
    description: string;
    amount: number;
    category_id: string;
    date: string;
    isCredit: boolean;
    isPaid: boolean;
    isFixed: boolean;
    dueDate?: string;
};