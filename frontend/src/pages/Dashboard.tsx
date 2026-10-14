import ExpenseCard from "../components/dashboard/expenseComponents/expenseCard";
import IncomeCard from "../components/dashboard/incomeComponents/IncomeCard";

const Dashboard = () => {

    return (
        <main>
            <IncomeCard />
            <ExpenseCard />
        </main>
    );
};

export default Dashboard;