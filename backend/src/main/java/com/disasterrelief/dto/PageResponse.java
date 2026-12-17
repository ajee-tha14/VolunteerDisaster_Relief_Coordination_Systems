package com.disasterrelief.dto;

import java.util.List;

public record PageResponse<T>(
        List<T> items,
        int page,
        int size,
        long totalItems,
        int totalPages
) {
    public static <T> PageResponse<T> of(List<T> fullList, int page, int size) {
        int safeSize = Math.max(1, Math.min(100, size));
        int safePage = Math.max(0, page);
        int total = fullList.size();
        int totalPages = (int) Math.ceil((double) total / safeSize);
        int fromIndex = Math.min(safePage * safeSize, total);
        int toIndex = Math.min(fromIndex + safeSize, total);
        return new PageResponse<>(
                fullList.subList(fromIndex, toIndex),
                safePage,
                safeSize,
                total,
                Math.max(1, totalPages)
        );
    }
}
