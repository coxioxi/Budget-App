import { useEffect } from "react";
import { UserAuth } from "../context/AuthContext";
import type { Category } from "../types/category";
import ExpenseCard from "../components/dashboard/expenseComponents/expenseCard";
import IncomeCard from "../components/dashboard/incomeComponents/IncomeCard";

const Dashboard = () => {
    const { session } = UserAuth();

    useEffect(() => {
        const ensureUndefinedCategory = async () => {
            if (!session) return;

            const headers = {
                Authorization: `Bearer ${session.access_token}`,
                "Content-Type": "application/json",
            };

            try {
                // Fetch the user's existing categories
                const response = await fetch(
                    "http://localhost:8080/api/category",
                    { headers }
                );

                if (!response.ok) {
                    throw new Error("Failed to fetch categories");
                }

                const categories: Category[] = await response.json();

                // Check whether Undefined already exists
                const undefinedExists = categories.some(
                    category =>
                        category.name.toLowerCase() === "undefined"
                );

                // Create it if it doesn't exist
                if (!undefinedExists) {
                    const createResponse = await fetch(
                        "http://localhost:8080/api/category",
                        {
                            method: "POST",
                            headers,
                            body: JSON.stringify({
                                name: "Undefined",
                                color: "#808080",
                            }),
                        }
                    );

                    if (!createResponse.ok) {
                        throw new Error(
                            "Failed to create Undefined category"
                        );
                    }
                }
            } catch (error) {
                console.error(
                    "Error ensuring Undefined category exists:",
                    error
                );
            }
        };

        ensureUndefinedCategory();
    }, [session]);

    return (
        <main>
            <IncomeCard />
            <ExpenseCard />
        </main>
    );
};

export default Dashboard;
