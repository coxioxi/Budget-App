import type { Category } from "../types/category";

/**
 * The "Undefined" category is created automatically for every user (see
 * Dashboard.tsx), so it can't be edited or deleted.
 */
export function isUndefinedCategory(category: Category): boolean {
    return category.name.toLowerCase() === "undefined";
}
