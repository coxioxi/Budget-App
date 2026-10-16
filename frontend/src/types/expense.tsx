import type { Category } from "./category";

export type ExpenseDateRange = 
| "Week" 
| "Month" 
| "Year"
| "All"
| "Custom";

export type Expense = {
    id: string;
    description: string;
    amount: number;
    category_id: string;
    date: string;
    dueDate?: string;
    is_credit: boolean;
    is_paid: boolean;
    is_fixed: boolean;
}