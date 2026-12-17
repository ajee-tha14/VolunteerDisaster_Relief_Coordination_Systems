import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import PaginationBar from '../components/PaginationBar';

describe('PaginationBar component', () => {
  it('renders page indicators and triggers page changes', () => {
    const onPageChange = vi.fn();
    render(<PaginationBar page={1} totalPages={3} totalItems={24} onPageChange={onPageChange} />);
    expect(screen.getByText(/Page 2 of 3 \(24 records\)/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Previous/i }));
    expect(onPageChange).toHaveBeenCalledWith(0);

    fireEvent.click(screen.getByRole('button', { name: /Next/i }));
    expect(onPageChange).toHaveBeenCalledWith(2);
  });
});
