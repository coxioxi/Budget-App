import { useEffect, useState } from "react";
import { UserAuth } from "../context/AuthContext";

type Expense = {
    id: string;
    categoryId: string;
    description: string;
    dateTime: string;
    dueDate: string;
    amount: number;
    paidDate: string | null;
    isFixed: boolean;
    isCredit: boolean;
};

const Dashboard = () => {

    const { session } = UserAuth();

    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [expenseId, setExpenseId] = useState<string | null>(null);

    const createExpenses = async (): Promise<string | null> => {
        if (!session) {
            return null;
        }

        const response = await fetch("http://localhost:8080/api/expense", {
            method: "POST",
            body: JSON.stringify({
                categoryId: "ec35c025-65e6-44f4-ac7c-c253af5002fc",
                description: "Test expense",
                dateTime: new Date().toISOString(),
                dueDate: new Date().toISOString(),
                paidDate: new Date().toISOString().split("T")[0],
                isFixed: false,
                isCredit: false,
                amount: 100
            }),
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${session.access_token}`,
            },
        });

        const data = await response.json();

        console.log("Created expense:", data);

        if (!response.ok) {
            return null;
        }

        setExpenseId(data.id);

        return data.id;
    };

    const updateExpenses = async (expenseId: string) => {
        if (!session) {
            return;
        }

        const response = await fetch(
            `http://localhost:8080/api/expense/${expenseId}`,
            {
                method: "PATCH",
                body: JSON.stringify({
                    categoryId: "ec35c025-65e6-44f4-ac7c-c253af5002fc",
                    description: "Updated expense",
                    dateTime: new Date().toISOString(),
                    dueDate: new Date().toISOString(),
                    paidDate: new Date().toISOString().split("T")[0],
                    isFixed: false,
                    isCredit: false,
                    amount: 150
                }),
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${session.access_token}`,
                },
            }
        );

        const data = await response.json();

        console.log("Updated expense:", data);
    };

    const getExpenses = async () => {
        if (!session) {
            return;
        }

        const response = await fetch("http://localhost:8080/api/expense", {
            method: "GET",
            headers: {
                Authorization: `Bearer ${session.access_token}`,
            },
        });

        const data = await response.json();

        console.log("Expenses:", data);

        if (response.ok) {
            setExpenses(data);
        }
    };

    const deleteExpenses = async (expenseId: string) => {
        if (!session) {
            return;
        }

        const response = await fetch(
            `http://localhost:8080/api/expense/${expenseId}`,
            {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${session.access_token}`,
                },
            }
        );

        const data = await response.json();

        console.log("Deleted expense:", data);
    };

    useEffect(() => {
        const runTests = async () => {
            const id = await createExpenses();

            if (!id) {
                console.log("Expense was not created.");
                return;
            }

            console.log("Expense ID:", id);

            await updateExpenses(id);
            await getExpenses();
            //await deleteExpenses(id);
        };

        if (session) {
            runTests();
        }
    }, [session]);

    return (
        <div>
            Dashboard
            <p>Current expense ID: {expenseId}</p>
        </div>
    );
};

export default Dashboard;