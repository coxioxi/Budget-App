import type { Income } from "../../types/Income";
import { useState } from "react";
import IncomeUpdateForm from "./IncomeUpdateForm"

interface IncomeItemProps {
    income: Income;
}

function IncomeItem({ income }: IncomeItemProps) {
    const [showUpdateIncomeForm, setShowUpdateIncomeForm] = useState(false)

    return (
        <div className="income-item">

            <div>
                <h3>{income.source}</h3>

                <p>
                    {income.frequency} · {income.date}
                </p>
            </div>

            <div>
                <span>${income.amount}</span>

                <button className="three-dots" onClick={()=>setShowUpdateIncomeForm(true)}>
                    ⋮
                </button>

                {showUpdateIncomeForm && (
                    <div
                        className="form-backdrop"
                        onClick={() => setShowUpdateIncomeForm(false)}
                    >
                    <div onClick={(e) => e.stopPropagation()}>
                        <IncomeUpdateForm 
                            income={income}
                            onClose={() => setShowUpdateIncomeForm(false)}
                        />
                    </div>
                </div>
                )}
            </div>

        </div>
    );
}

export default IncomeItem;