import type { Category } from "./category";

export type ExpenseDateRange = 
| "Week" 
| "Month" 
| "Year"
| "All"
| "Custom";

export type Expense = {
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
    dueDate: string | null;
    isCredit: boolean;
    isPaid: boolean;
    isFixed: boolean;
};

export type ExpenseTab = 
    | "Non-Fixed" 
    | "Fixed" 
    | "Credit Card";