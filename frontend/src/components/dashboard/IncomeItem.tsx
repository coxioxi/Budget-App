import type { Income } from "../../types/Income";

interface IncomeItemProps {
    income: Income;
}

function IncomeItem({ income }: IncomeItemProps) {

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

                <button>⋮</button>
            </div>

        </div>
    );
}

export default IncomeItem;