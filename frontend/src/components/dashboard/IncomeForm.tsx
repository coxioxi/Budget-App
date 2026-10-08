const IncomeForm = () => {
    return (
        <form className="income-form">
            <h2>Add Income</h2>

            <label htmlFor="source">Source:</label>
            <input id="source" type="text" name="source" />

            <label htmlFor="amount">Amount:</label>
            <input id="amount" type="number" name="amount" />

            <label htmlFor="frequency">Frequency:</label>
            <select id="frequency" name="frequency">
                <option value="WEEKLY">Weekly</option>
                <option value="BIWEEKLY">Biweekly</option>
                <option value="MONTHLY">Monthly</option>
            </select>

            <label htmlFor="date">Date:</label>
            <input id="date" type="date" name="date" />

            <button type="submit">Add Income</button>
        </form>
    );
};

export default IncomeForm;