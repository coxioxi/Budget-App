import type { Income } from "../../../types/Income";
import { useEffect, useRef, useState } from "react";
import { UserAuth } from "../../../context/AuthContext";
import IncomeUpdateForm from "./IncomeUpdateForm";

interface IncomeItemProps {
    income: Income;
    onIncomeUpdated: () => Promise<void>;
}

function IncomeItem({ income, onIncomeUpdated }: IncomeItemProps) {
    const { session } = UserAuth();

    const [showDropdown, setShowDropdown] = useState(false);
    const [showUpdateIncomeForm, setShowUpdateIncomeForm] = useState(false);
    const [error, setError] = useState("");

    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target as Node)
            ) {
                setShowDropdown(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    const handleEdit = () => {
        setShowDropdown(false);
        setShowUpdateIncomeForm(true);
    };

    const handleDelete = async () => {
        if (!session) {
            setError("You must be signed in to delete income.");
            return;
        }

        const confirmed = window.confirm(
            `Are you sure you want to delete "${income.source}"?`
        );

        if (!confirmed) {
            return;
        }

        try {
            setError("");

            const response = await fetch(
                `http://localhost:8080/api/income/${income.id}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${session.access_token}`
                    }
                }
            );

            if (!response.ok) {
                throw new Error("Failed to delete income.");
            }

            setShowDropdown(false);
            await onIncomeUpdated();
        } catch {
            setError("Failed to delete income. Please try again.");
        }
    };

    return (
        <div className="income-item">
            {error && <p role="alert">{error}</p>}

            {/* Income details */}
            <div>
                <h3>{income.source}</h3>

                <p>
                    {income.frequency} · {income.date}
                </p>
            </div>

            {/* Amount and dropdown menu */}
            <div className="income-item-actions">
                <span>${income.amount}</span>

                <div className="income-dropdown-container" ref={dropdownRef}>
                    <button
                        type="button"
                        className="three-dots"
                        aria-label="Income options"
                        aria-expanded={showDropdown}
                        onClick={() => setShowDropdown((previous) => !previous)}
                    >
                        ⋮
                    </button>

                    {showDropdown && (
                        <div className="income-dropdown">
                            <button
                                type="button"
                                onClick={handleEdit}
                            >
                                Edit
                            </button>

                            <button
                                type="button"
                                className="delete-option"
                                onClick={handleDelete}
                            >
                                Delete
                            </button>
                        </div>
                    )}
                </div>

                {/* Update form modal */}
                {showUpdateIncomeForm && (
                    <div
                        className="form-backdrop"
                        onClick={() => setShowUpdateIncomeForm(false)}
                    >
                        <div onClick={(e) => e.stopPropagation()}>
                            <IncomeUpdateForm
                                income={income}
                                onClose={() => setShowUpdateIncomeForm(false)}
                                onIncomeUpdated={onIncomeUpdated}
                            />
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default IncomeItem;