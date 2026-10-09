import { useState } from "react";
import { UserAuth } from "../../context/AuthContext";
import type { CreateIncomeRequest } from "../../types/Income";
import type { IncomeFrequency } from "../../types/Income";

const IncomeForm = () => {
    const { session } = UserAuth();
    const [incomes, setIncomes] = useState<CreateIncomeRequest[]>([]);
    const [showIncomeForm, setShowIncomeForm] = useState(false);
    const [error, setError] = useState("");
    const [source, setSource] = useState("");
    const [amount, setAmount] = useState("");
    const [frequency, setFrequency] = useState<IncomeFrequency>("MONTHLY");
    const [date, setDate] = useState("");

    const createIncome = async (income: CreateIncomeRequest) => {
        if(!session)
            return;

        const response = await fetch("http://localhost:8080/api/income", {
            method: "POST",
            body: JSON.stringify({
                source: income.source,
                amount: income.amount,
                frequency: income.frequency,
                date: income.date
            }),
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${session.access_token}`
            }    
        });

        if (!response.ok) {
            throw new Error("Failed to create income");
        }
    }; 

    const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault()

        try {
        const income = {
            source,
            amount: Number(amount),
            frequency,
            date
        };

        await createIncome(income);
        } catch {
            setError("Failed to create income. Please try again.");
        }
    };

    return (
        <form className="income-form" onSubmit={handleSubmit}>
            <h2>Add Income</h2>

            <label htmlFor="source">Source:</label>
            <input 
                id="source" 
                type="text" 
                name="source"
                value={source} 
                onChange={(e) => setSource(e.target.value)}
                required
            />

            <label htmlFor="amount">Amount:</label>
            <input 
                id="amount"
                type="number" 
                name="amount" 
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
            />

            <label htmlFor="frequency">Frequency:</label>
            <select 
                id="frequency" 
                name="frequency"
                value={frequency}
                onChange={(e) => setFrequency(e.target.value as IncomeFrequency)}
                required
            >

                <option value="WEEKLY">Weekly</option>
                <option value="BIWEEKLY">Biweekly</option>
                <option value="MONTHLY">Monthly</option>
            </select>

            <label htmlFor="date">Date:</label>
            <input 
                id="date" 
                type="date" 
                name="date" 
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
            />

            <button type="submit" onClick={() => setShowIncomeForm(false)}>Add Income</button>
        </form>
    );
};

export default IncomeForm;