import { useState } from "react";
import { UserAuth } from "../../context/AuthContext";
import type { Income } from "../../types/Income";
import type { IncomeFrequency } from "../../types/Income";

interface IncomeFormProps {
    income: Income;
    onClose: () => void;
}

const IncomeUpdateForm = ({ income, onClose }: IncomeFormProps) => {
    const { session } = UserAuth();
    const [error, setError] = useState("");
    const [source, setSource] = useState(income.source);
    const [amount, setAmount] = useState(String(income.amount));
    const [frequency, setFrequency] = useState<IncomeFrequency>(income.frequency);
    const [date, setDate] = useState(income.date);

    const updateIncome = async (updatedIncome: Income) => {
        if (!session) {
            throw new Error("You must be signed in to update income.");
        }

        const response = await fetch(
            `http://localhost:8080/api/income/${updatedIncome.id}`,
            {
                method: "PATCH",
                body: JSON.stringify({
                    source: updatedIncome.source,
                    amount: updatedIncome.amount,
                    frequency: updatedIncome.frequency,
                    date: updatedIncome.date
                }),
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${session.access_token}`
                }
            }
        );

        if (!response.ok) {
            throw new Error("Failed to update income");
        }
    };

    const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError("");

        try {
            const updatedIncome: Income = {
                id: income.id,
                source,
                amount: Number(amount),
                frequency,
                date
            };

            await updateIncome(updatedIncome);
            onClose();
        } catch {
            setError("Failed to update income. Please try again.");
        }
    };

    return (
        <form className="income-form" onSubmit={handleSubmit}>
            <h2>Update Income</h2>

            {error && <p role="alert">{error}</p>}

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
                onChange={(e) =>
                    setFrequency(e.target.value as IncomeFrequency)
                }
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

            <button type="submit">Update Income</button>
        </form>
    );
};

export default IncomeUpdateForm;
