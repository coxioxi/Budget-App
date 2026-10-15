import { useState } from "react";
import type { Category } from "../../../types/category";

interface ExpenseCategorySectionProps {
    category: Category;
}

function ExpenseCategorySection({
    category,
}: ExpenseCategorySectionProps) {
    const [isExpanded, setIsExpanded] = useState(false);

    return (
        <section className="expense-category-section">
            <button
                type="button"
                className="expense-category-header"
                aria-expanded={isExpanded}
                onClick={() => setIsExpanded((previous) => !previous)}
            >
                <span className="expense-category-name">
                    <span
                        className="expense-category-color"
                        style={{ backgroundColor: category.color }}
                        aria-hidden="true"
                    />

                    {category.name}
                </span>

                <span
                    className={`expense-category-chevron ${
                        isExpanded ? "expanded" : ""
                    }`}
                    aria-hidden="true"
                >
                    ▾
                </span>
            </button>

            {isExpanded && (
                <div className="expense-category-items">
                    {/* Future expense items will be rendered here. */}
                </div>
            )}
        </section>
    );
}

export default ExpenseCategorySection;
