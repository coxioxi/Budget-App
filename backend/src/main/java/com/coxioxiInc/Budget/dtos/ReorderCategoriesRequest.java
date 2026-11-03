package com.coxioxiInc.Budget.dtos;

import java.util.List;
import java.util.UUID;

public class ReorderCategoriesRequest {
    // Every one of the user's category ids, in the new display order.
    private List<UUID> categoryIds;

    public List<UUID> getCategoryIds() {
        return categoryIds;
    }

    public void setCategoryIds(List<UUID> categoryIds) {
        this.categoryIds = categoryIds;
    }
}
