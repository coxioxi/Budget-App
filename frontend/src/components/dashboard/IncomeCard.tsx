import type { Income } from "../../types/Income";
import { UserAuth } from "../../context/AuthContext";
import { useEffect, useState } from "react";
import IncomeItem from "./IncomeItem";
import IncomeForm from "./IncomeForm";
import "./IncomeCard.css";

function IncomeCard() {
    
    const { session } = UserAuth();
    const [incomes, setIncomes] = useState<Income[]>([]);
    const [showIncomeForm, setShowIncomeForm] = useState(false);

    const getIncomes = async () => {
        if(!session)
            return [];

        const response = await fetch("http://localhost:8080/api/income",{
            method: "GET",
            headers: {
                Authorization: `Bearer ${session.access_token}`
            }    
        });

        return response.json();
    };

    useEffect(() => {
        const fetchIncomes = async () => {
            const data = await getIncomes();
            setIncomes(data);
        };

        fetchIncomes();
    }, [session]);

    return (
    <div className="income-card">

        {/* Card header */}
        <div className="income-card-header">
            <h2>Income</h2>

            {/* Add income button */}
            <button className="add-income-button" onClick={() => setShowIncomeForm(true)}>
                +
            </button>
        </div>

        {/* Income form */}
        {showIncomeForm && (
            <div
                className="form-backdrop"
                onClick={() => setShowIncomeForm(false)}
            >
                <div onClick={(e) => e.stopPropagation()}>
                    <IncomeForm />
                </div>
            </div>
        )}

        {/* Income list */}
        <div className="income-list">
            {incomes.length === 0 ? (
                <p>Add an income to get started</p>
            ) : (
                incomes.map((income) => (
                    <IncomeItem
                        key={income.id}
                        income={income}
                    />
                ))
            )}
        </div>

    </div>
);
}

export default IncomeCard;