import type { Category } from "./category";
// Matches the backend's ExpenseFrequency enum.
export type ExpenseFrequency =
    | "WEEKLY"
    | "BIWEEKLY"
    | "MONTHLY";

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
    date: string | null;
    dueDate: string | null;
    description: string;
    isFixed: boolean;
    isCredit: boolean;
    // "YYYY-MM-DD" when paid, null when unpaid.
    paidDate: string | null;
    // Only used by fixed expenses; null otherwise.
    frequency: ExpenseFrequency | null;
    // First due date of a recurring schedule; managed by the backend.
    recurrenceStartDate: string | null;
    userId: string;
}

export type CreateExpenseRequest = {
    description: string;
    amount: number;
    category_id: string;
    date: string | null;
    dueDate: string | null;
    isCredit: boolean;
    // "YYYY-MM-DD" when paid, null when unpaid.
    paidDate: string | null;
    isFixed: boolean;
    frequency: ExpenseFrequency | null;
};

export type ExpenseTab = 
    | "Non-Fixed" 
    | "Fixed" 
    | "Credit Card";