/**
 * Web Checkout & Confirmation — Delivery Address Tests
 *
 * Verifies:
 * 1. No hardcoded demo address or phone is ever pre-filled.
 * 2. Empty address and invalid BD phone are rejected before calling POST /orders.
 * 3. Customer without saved addresses can submit a valid new address.
 * 4. Customer with saved addresses can select/change saved addresses and submit address_id.
 * 5. Customer with saved addresses can switch to entering a brand-new address.
 * 6. Confirmation page displays the exact saved order shipping address & phone.
 */
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const { push, replace, toastSuccess, toastError, searchParamsGet } = vi.hoisted(() => ({
  push: vi.fn(),
  replace: vi.fn(),
  toastSuccess: vi.fn(),
  toastError: vi.fn(),
  searchParamsGet: vi.fn(() => '501'),
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push, replace }),
  usePathname: () => '/checkout',
  useSearchParams: () => ({ get: searchParamsGet }),
}));

vi.mock('@/components/layouts/StorefrontShell', () => ({
  StorefrontShell: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock('@/lib/auth/auth-guard', () => ({
  AuthGuard: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock('@/lib/utils/toast', () => ({
  showToast: {
    success: toastSuccess,
    error: toastError,
  },
}));

const { mockGetAddresses, mockCreateAddress, mockCreateOrder, mockGetOrderById } = vi.hoisted(() => ({
  mockGetAddresses: vi.fn(),
  mockCreateAddress: vi.fn(),
  mockCreateOrder: vi.fn(),
  mockGetOrderById: vi.fn(),
}));

vi.mock('@/lib/api', () => ({
  addressApi: {
    getAll: mockGetAddresses,
    create: mockCreateAddress,
  },
  couponApi: {
    validate: vi.fn(),
  },
  orderApi: {
    create: mockCreateOrder,
    getById: mockGetOrderById,
  },
}));

vi.mock('@/lib/api/address.api', () => ({
  addressApi: {
    getAll: mockGetAddresses,
    create: mockCreateAddress,
  },
}));

vi.mock('@/lib/api/order.api', () => ({
  generateIdempotencyKey: () => 'test-idem-key-123456',
  orderApi: {
    create: mockCreateOrder,
    getById: mockGetOrderById,
  },
}));

import CheckoutPage from '@/app/checkout/page';
import OrderConfirmationPage from '@/app/checkout/confirmation/page';
import { useCartStore } from '@/stores/cart.store';
import { useAuthStore } from '@/stores/auth.store';

function renderWithQuery(ui: React.ReactElement) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

beforeEach(() => {
  push.mockReset();
  replace.mockReset();
  toastSuccess.mockReset();
  toastError.mockReset();
  mockGetAddresses.mockReset();
  mockCreateAddress.mockReset();
  mockCreateOrder.mockReset();
  mockGetOrderById.mockReset();
  searchParamsGet.mockReturnValue('501');

  useAuthStore.setState({
    user: { id: 7, role: 'USER', full_name: 'Customer One', phone: '01711111111' },
    access_token: 'tok',
    status: 'authenticated',
    isAuthenticated: true,
  });

  useCartStore.setState({
    items: [
      {
        productId: 10,
        variantId: 20,
        variantName: '5 kg',
        quantity: 2,
        name: 'Miniket Rice',
        price: 450,
      },
    ],
  });
});

afterEach(() => {
  cleanup();
});

describe('Web Checkout Delivery Address Handling', () => {
  it('never renders hardcoded demo address or phone when user has no saved addresses', async () => {
    mockGetAddresses.mockResolvedValue([]);
    renderWithQuery(<CheckoutPage />);

    await waitFor(() => {
      expect(screen.getByTestId('new-address-form')).toBeTruthy();
    });

    const addressInput = screen.getByLabelText(/Full Delivery Address/i) as HTMLTextAreaElement;
    const phoneInput = screen.getByLabelText(/Contact Phone/i) as HTMLInputElement;
    const nameInput = screen.getByLabelText(/Full Name/i) as HTMLInputElement;

    expect(addressInput.value).toBe('');
    expect(phoneInput.value).toBe('');
    expect(nameInput.value).toBe('');
    expect(document.body.textContent).not.toContain('Tejgaon Industrial Area');
    expect(document.body.textContent).not.toContain('01712345678');
  });

  it('blocks submission with empty address and does not call orderApi.create', async () => {
    mockGetAddresses.mockResolvedValue([]);
    renderWithQuery(<CheckoutPage />);

    await waitFor(() => {
      expect(screen.getByTestId('new-address-form')).toBeTruthy();
    });

    fireEvent.click(screen.getByRole('button', { name: /Place Order/i }));

    await waitFor(() => {
      expect(toastError).toHaveBeenCalled();
    });
    expect(mockCreateOrder).not.toHaveBeenCalled();
  });

  it('rejects invalid Bangladeshi phone number and does not call orderApi.create', async () => {
    mockGetAddresses.mockResolvedValue([]);
    renderWithQuery(<CheckoutPage />);

    await waitFor(() => {
      expect(screen.getByTestId('new-address-form')).toBeTruthy();
    });

    fireEvent.change(screen.getByLabelText(/Full Name/i), { target: { value: 'Rahim Mia' } });
    fireEvent.change(screen.getByLabelText(/Contact Phone/i), { target: { value: '12345' } });
    fireEvent.change(screen.getByLabelText(/Full Delivery Address/i), {
      target: { value: 'House 12, Road 4, Block B' },
    });
    fireEvent.change(screen.getByLabelText(/Area/i), { target: { value: 'Mirpur' } });
    fireEvent.change(screen.getByLabelText(/City/i), { target: { value: 'Dhaka' } });

    fireEvent.click(screen.getByRole('button', { name: /Place Order/i }));

    await waitFor(() => {
      expect(screen.getByText(/valid Bangladeshi phone number/i)).toBeTruthy();
    });
    expect(mockCreateOrder).not.toHaveBeenCalled();
  });

  it('submits customer-entered new delivery address and redirects to confirmation page', async () => {
    mockGetAddresses.mockResolvedValue([]);
    mockCreateOrder.mockResolvedValue({
      id: 501,
      order_number: 'MM-501',
      shipping_address: 'Rahim Mia, House 12, Road 4, Block B, Mirpur, Dhaka',
      shipping_phone: '01819223344',
    });

    renderWithQuery(<CheckoutPage />);

    await waitFor(() => {
      expect(screen.getByTestId('new-address-form')).toBeTruthy();
    });

    fireEvent.change(screen.getByLabelText(/Full Name/i), { target: { value: 'Rahim Mia' } });
    fireEvent.change(screen.getByLabelText(/Contact Phone/i), { target: { value: '01819223344' } });
    fireEvent.change(screen.getByLabelText(/Full Delivery Address/i), {
      target: { value: 'House 12, Road 4, Block B' },
    });
    fireEvent.change(screen.getByLabelText(/Area/i), { target: { value: 'Mirpur' } });
    fireEvent.change(screen.getByLabelText(/City/i), { target: { value: 'Dhaka' } });

    fireEvent.click(screen.getByRole('button', { name: /Place Order/i }));

    await waitFor(() => {
      expect(mockCreateOrder).toHaveBeenCalledTimes(1);
    });

    expect(mockCreateOrder).toHaveBeenCalledWith(
      expect.objectContaining({
        shipping_name: 'Rahim Mia',
        shipping_address: 'House 12, Road 4, Block B',
        shipping_area: 'Mirpur',
        shipping_city: 'Dhaka',
        shipping_phone: '01819223344',
      }),
      { idempotencyKey: 'test-idem-key-123456' },
    );
    expect(push).toHaveBeenCalledWith('/checkout/confirmation?orderId=501');
  });

  it('loads saved addresses, lets customer switch saved address, and submits selected address_id', async () => {
    mockGetAddresses.mockResolvedValue([
      {
        id: 11,
        label: 'Home',
        full_name: 'Nusrat Jahan',
        phone: '01711223344',
        address_line1: 'House 8, Road 2',
        area: 'Dhanmondi',
        city: 'Dhaka',
        is_default: true,
      },
      {
        id: 22,
        label: 'Office',
        full_name: 'Nusrat Jahan',
        phone: '01911223344',
        address_line1: 'Level 6, Gulshan Avenue',
        area: 'Gulshan-2',
        city: 'Dhaka',
        is_default: false,
      },
    ]);
    mockCreateOrder.mockResolvedValue({ id: 502, order_number: 'MM-502' });

    renderWithQuery(<CheckoutPage />);

    await waitFor(() => {
      expect(screen.getByTestId('saved-addresses-list')).toBeTruthy();
    });

    // Switch from default Home (11) to Office (22)
    const radios = screen.getAllByRole('radio', { name: /Home|Office/i });
    fireEvent.click(radios[1]!);

    fireEvent.click(screen.getByRole('button', { name: /Place Order/i }));

    await waitFor(() => {
      expect(mockCreateOrder).toHaveBeenCalledTimes(1);
    });

    expect(mockCreateOrder).toHaveBeenCalledWith(
      expect.objectContaining({
        address_id: 22,
        shipping_phone: '01911223344',
      }),
      { idempotencyKey: 'test-idem-key-123456' },
    );
    expect(push).toHaveBeenCalledWith('/checkout/confirmation?orderId=502');
  });

  it('allows switching from saved addresses to entering a brand-new delivery address', async () => {
    mockGetAddresses.mockResolvedValue([
      {
        id: 11,
        label: 'Home',
        full_name: 'Nusrat Jahan',
        phone: '01711223344',
        address_line1: 'House 8, Road 2',
        area: 'Dhanmondi',
        city: 'Dhaka',
        is_default: true,
      },
    ]);
    mockCreateOrder.mockResolvedValue({ id: 503, order_number: 'MM-503' });

    renderWithQuery(<CheckoutPage />);

    await waitFor(() => {
      expect(screen.getByTestId('saved-addresses-list')).toBeTruthy();
    });

    fireEvent.click(screen.getByRole('button', { name: /New Address/i }));

    await waitFor(() => {
      expect(screen.getByTestId('new-address-form')).toBeTruthy();
    });

    fireEvent.change(screen.getByLabelText(/Full Name/i), { target: { value: 'Tanvir Ahmed' } });
    fireEvent.change(screen.getByLabelText(/Contact Phone/i), { target: { value: '01611223344' } });
    fireEvent.change(screen.getByLabelText(/Full Delivery Address/i), {
      target: { value: 'House 99, Road 11, Sector 7' },
    });
    fireEvent.change(screen.getByLabelText(/Area/i), { target: { value: 'Uttara' } });
    fireEvent.change(screen.getByLabelText(/City/i), { target: { value: 'Dhaka' } });

    fireEvent.click(screen.getByRole('button', { name: /Place Order/i }));

    await waitFor(() => {
      expect(mockCreateOrder).toHaveBeenCalledTimes(1);
    });

    const submittedPayload = mockCreateOrder.mock.calls[0]![0];
    expect(submittedPayload.address_id).toBeUndefined();
    expect(submittedPayload.shipping_name).toBe('Tanvir Ahmed');
    expect(submittedPayload.shipping_address).toBe('House 99, Road 11, Sector 7');
    expect(submittedPayload.shipping_phone).toBe('01611223344');
  });

  it('displays the persisted customer delivery address on the Order Confirmation page', async () => {
    mockGetOrderById.mockResolvedValue({
      id: 501,
      order_number: 'MM-501',
      status: 'PENDING',
      total_amount: 900,
      discount_amount: 0,
      delivery_charge: 0,
      final_amount: 900,
      shipping_address: 'Rahim Mia, House 12, Road 4, Block B, Mirpur, Dhaka',
      shipping_phone: '01819223344',
      payment_method: 'COD',
      items: [
        {
          id: 1,
          product_name: 'Miniket Rice',
          quantity: 2,
          unit_price: 450,
          total_price: 900,
        },
      ],
    });

    renderWithQuery(<OrderConfirmationPage />);

    await waitFor(() => {
      expect(screen.getByTestId('confirmation-shipping-address').textContent).toBe(
        'Rahim Mia, House 12, Road 4, Block B, Mirpur, Dhaka',
      );
    });
    expect(screen.getByTestId('confirmation-shipping-phone').textContent).toContain('01819223344');
  });
});
