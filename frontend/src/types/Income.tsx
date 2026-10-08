export type IncomeFrequency = 
| "WEEKLY"
| "BIWEEKLY"
| "MONTHLY"

export type Income = {
    id: string;
    source: string;
    amount: number;
    frequency: IncomeFrequency;
    date: string;
}
