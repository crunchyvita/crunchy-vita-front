'use client';

import { useEffect, useState } from 'react';

const API_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');

// Whether ordering without an account is allowed. Driven by the backend's GUEST_CHECKOUT_ENABLED
// (exposed as settings.features.guestCheckout); fetched once per page load.
let pending = null;
export function fetchGuestCheckoutEnabled() {
  if (!pending) {
    pending = fetch(`${API_URL}/settings`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => data?.data?.features?.guestCheckout === true)
      .catch(() => false);
  }
  return pending;
}

export function useGuestCheckout() {
  const [state, setState] = useState({ enabled: false, loading: true });
  useEffect(() => {
    let alive = true;
    fetchGuestCheckoutEnabled().then((enabled) => alive && setState({ enabled, loading: false }));
    return () => {
      alive = false;
    };
  }, []);
  return state;
}
