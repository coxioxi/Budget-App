import type { ExpenseDateRange } from "../../../types/expense";
import { UserAuth } from "../../../context/AuthContext";
import { useEffect, useState } from "react";
import "./ExpenseCard.css";

function formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function getDateBounds(dateRange: ExpenseDateRange) {
    const today = new Date();
    const start = new Date(today);

    if (dateRange === "Week") {
        const daysSinceMonday = (today.getDay() + 6) % 7;
        start.setDate(today.getDate() - daysSinceMonday);
    } else if (dateRange === "Month") {
        start.setDate(1);
    }

    return {
        startDate: formatDate(start),
        endDate: formatDate(today),
    };
}

function ExpenseCard() {
    const { session } = UserAuth();

    const [amount, setAmount] = useState<number>(0);
    const [dateRange, setDateRange] =
        useState<ExpenseDateRange>("Week");

    const [customStartDate, setCustomStartDate] = useState("");
    const [customEndDate, setCustomEndDate] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!session) {
            setAmount(0);
            return;
        }

        const { startDate, endDate } =
            dateRange === "Custom"
                ? {
                      startDate: customStartDate,
                      endDate: customEndDate,
                  }
                : getDateBounds(dateRange);

        if (!startDate || !endDate) {
            setAmount(0);
            setError("");
            return;
        }

        if (startDate > endDate) {
            setAmount(0);
            setError("Start date must be before end date.");
            return;
        }

        const controller = new AbortController();

        async function fetchExpenseAmount() {
            setLoading(true);
            setError("");

            try {
                if (!session) {
                    setAmount(0);
                    return;
                }

                // Send the selected date range to Spring Boot.
                const params = new URLSearchParams({
                    startDate,
                    endDate,
                });

                const response = await fetch(
                    `http://localhost:8080/api/expense/total/range?${params.toString()}`,
                    {
                        method: "GET",
                        headers: {
                            Authorization: `Bearer ${session.access_token}`,
                        },
                        signal: controller.signal,
                    }
                );

                if (!response.ok) {
                    throw new Error("Failed to fetch expense amount.");
                }

                const total: number = await response.json();
                setAmount(total);
            } catch (err) {
                if (err instanceof Error && err.name === "AbortError") {
                    return;
                }

                setError("Could not load expenses.");
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        fetchExpenseAmount();

        return () => controller.abort();
    }, [
        session,
        dateRange,
        customStartDate,
        customEndDate,
    ]);

    function handleCardClick() {
        // TODO: Navigate to the detailed expenses report.
        console.log("Open detailed expenses report");
    }

    return (
        <div
            className="expense-card"
            role="button"
            tabIndex={0}
            onClick={handleCardClick}
            onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    handleCardClick();
                }
            }}
        >
            <div className="expense-card-header">
                <h2>Expenses</h2>

                <select
                    id="date-range"
                    name="date-range"
                    value={dateRange}
                    onChange={(event) =>
                        setDateRange(
                            event.target.value as ExpenseDateRange
                        )
                    }
                    onClick={(event) => event.stopPropagation()}
                >
                    <option value="Week">Week</option>
                    <option value="Month">Month</option>
                    <option value="Custom">Custom</option>
                </select>
            </div>

            {dateRange === "Custom" && (
                <div
                    className="expense-card-date-inputs"
                    onClick={(event) => event.stopPropagation()}
                >
                    <label>
                        From
                        <input
                            type="date"
                            value={customStartDate}
                            max={customEndDate || formatDate(new Date())}
                            onChange={(event) =>
                                setCustomStartDate(event.target.value)
                            }
                        />
                    </label>

                    <label>
                        To
                        <input
                            type="date"
                            value={customEndDate}
                            min={customStartDate || undefined}
                            max={formatDate(new Date())}
                            onChange={(event) =>
                                setCustomEndDate(event.target.value)
                            }
                        />
                    </label>
                </div>
            )}

            <div className="expense-card-total">
                {loading ? (
                    <p>Loading...</p>
                ) : error ? (
                    <p>{error}</p>
                ) : (
                    <p>
                        {amount.toLocaleString("en-US", {
                            style: "currency",
                            currency: "USD",
                        })}
                    </p>
                )}
            </div>

            <p className="expense-card-footer">
                {dateRange === "Week"
                    ? "This week"
                    : dateRange === "Month"
                      ? "This month"
                      : "Selected period"}
                {" · "}View report →
            </p>
        </div>
    );
}

export default ExpenseCard;