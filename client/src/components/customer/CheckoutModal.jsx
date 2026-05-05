import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loadStripe } from '@stripe/stripe-js';
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements,
} from '@stripe/react-stripe-js';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { ordersApi, paymentsApi } from '../../services/api';
import { formatPrice } from '../../utils/formatters';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);

const modalOverlay = {
  position: 'fixed', inset: 0,
  background: 'rgba(0,0,0,0.6)',
  zIndex: 2000,
  display: 'flex', alignItems: 'center',
  justifyContent: 'center', padding: '1rem',
};

const modalBox = {
  background: 'var(--color-white)',
  borderRadius: 'var(--border-radius-lg)',
  width: '100%', maxWidth: '500px',
  maxHeight: '90vh', overflow: 'auto',
  boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
};

const modalHeader = {
  background: 'var(--color-primary)',
  padding: '1.25rem 1.5rem',
  display: 'flex', justifyContent: 'space-between',
  alignItems: 'center',
};

const closeBtn = {
  background: 'none', border: 'none',
  color: 'var(--color-white)',
  fontSize: '1.5rem', cursor: 'pointer',
};

const inputStyle = {
  width: '100%', padding: '10px 12px',
  border: '1.5px solid #e5e7eb',
  borderRadius: 'var(--border-radius)',
  fontSize: '0.95rem', outline: 'none',
  boxSizing: 'border-box', marginBottom: '0',
};

const primaryBtn = {
  width: '100%', padding: '12px',
  background: 'var(--color-primary)',
  color: 'var(--color-white)',
  border: 'none', borderRadius: 'var(--border-radius)',
  fontWeight: 700, fontSize: '1rem', cursor: 'pointer',
};

const highlightBtn = {
  width: '100%', padding: '12px',
  background: 'var(--color-highlight)',
  color: 'var(--color-white)',
  border: 'none', borderRadius: 'var(--border-radius)',
  fontWeight: 700, fontSize: '1rem', cursor: 'pointer',
};

const disabledBtn = {
  ...highlightBtn,
  background: '#e5e7eb', color: '#9ca3af', cursor: 'not-allowed',
};

const fieldLabel = {
  display: 'block', fontWeight: 600,
  marginBottom: '4px', fontSize: '0.9rem',
  color: 'var(--color-primary)',
};

const errorText = {
  color: '#dc2626', fontSize: '0.8rem', marginTop: '4px',
};

// ─── Step indicator ───────────────────────────────────────────────────────────

const StepBar = ({ current, total }) => (
  <div style={{
    display: 'flex', padding: '1rem 1.5rem',
    gap: '8px', borderBottom: '1px solid #f3f4f6',
  }}>
    {Array.from({ length: total }).map((_, i) => (
      <div key={i} style={{
        flex: 1, height: '4px', borderRadius: '2px',
        background: i < current
          ? 'var(--color-highlight)' : '#e5e7eb',
        transition: 'background 0.3s',
      }} />
    ))}
  </div>
);

// ─── Order summary (reused in steps 2 and 3) ─────────────────────────────────

const OrderSummary = ({ cartItems, cartTotal }) => (
  <div style={{
    background: 'var(--color-background)',
    borderRadius: 'var(--border-radius)',
    padding: '1rem', marginBottom: '1.5rem',
  }}>
    <h4 style={{ color: 'var(--color-primary)', marginBottom: '0.75rem', margin: '0 0 0.75rem' }}>
      Order Summary
    </h4>
    {cartItems.map(i => (
      <div key={i.cartItemId} style={{
        display: 'flex', justifyContent: 'space-between',
        fontSize: '0.9rem', marginBottom: '4px',
        color: 'var(--color-text)',
      }}>
        <span>{i.menuItem.name} x{i.quantity}</span>
        <span>{formatPrice(i.itemTotal)}</span>
      </div>
    ))}
    <div style={{
      borderTop: '1px solid #e5e7eb', marginTop: '8px',
      paddingTop: '8px', display: 'flex',
      justifyContent: 'space-between',
      fontWeight: 800, fontSize: '1.1rem',
    }}>
      <span>Total</span>
      <span style={{ color: 'var(--color-highlight)' }}>€{cartTotal}</span>
    </div>
  </div>
);

// ─── Stripe payment form (rendered inside <Elements>) ────────────────────────

const StripePaymentForm = ({ customerData, onSuccess, onBack }) => {
  const stripe = useStripe();
  const elements = useElements();
  const { showToast } = useToast();
  const { cartItems, cartTotal, clearCart } = useCart();
  const navigate = useNavigate();
  const [paying, setPaying] = useState(false);
  const [stripeError, setStripeError] = useState(null);

  const handlePay = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setPaying(true);
    setStripeError(null);

    const { error: submitError } = await elements.submit();
    if (submitError) {
      setStripeError(submitError.message);
      setPaying(false);
      return;
    }

    try {
      const amountInCents = Math.round(parseFloat(cartTotal) * 100);
      const intentRes = await paymentsApi.createIntent(amountInCents);
      const { clientSecret } = intentRes.data.data;

      const { error: confirmError, paymentIntent } = await stripe.confirmPayment({
        elements,
        clientSecret,
        confirmParams: { return_url: window.location.origin },
        redirect: 'if_required',
      });

      if (confirmError) {
        setStripeError(confirmError.message);
        setPaying(false);
        return;
      }

      if (paymentIntent && paymentIntent.status === 'succeeded') {
        const orderRes = await ordersApi.create({
          ...customerData,
          paymentMethod: 'card',
          stripePaymentId: paymentIntent.id,
          items: cartItems.map(i => ({
            menuItemId: i.menuItem.id,
            quantity: i.quantity,
            removedIngredients: i.removedIngredients,
          })),
        });
        clearCart();
        navigate(`/order/${orderRes.data.data.orderReference}`);
      }
    } catch {
      showToast('Payment failed. Please try again.', 'error');
      setPaying(false);
    }
  };

  return (
    <form onSubmit={handlePay}>
      <OrderSummary cartItems={cartItems} cartTotal={cartTotal} />

      <div style={{ marginBottom: '1.5rem' }}>
        <PaymentElement />
      </div>

      {stripeError && (
        <p style={{ ...errorText, marginBottom: '1rem' }}>
          {stripeError}
        </p>
      )}

      <button
        type="submit"
        disabled={!stripe || paying}
        style={!stripe || paying ? disabledBtn : highlightBtn}
      >
        {paying ? 'Processing payment...' : `Pay €${cartTotal}`}
      </button>

      <button
        type="button"
        onClick={onBack}
        disabled={paying}
        style={{
          marginTop: '0.75rem', background: 'none',
          border: 'none', color: '#6b7280',
          cursor: paying ? 'not-allowed' : 'pointer',
          fontSize: '0.9rem', width: '100%', padding: '8px',
        }}
      >
        ← Back
      </button>
    </form>
  );
};

// ─── Main CheckoutModal ───────────────────────────────────────────────────────

const CheckoutModal = ({ onClose }) => {
  const { cartItems, cartTotal, clearCart } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [clientSecret, setClientSecret] = useState(null);

  const [form, setForm] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    specialInstructions: '',
  });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.customerName.trim()) e.customerName = 'Name is required';
    if (!form.customerEmail.trim()) e.customerEmail = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.customerEmail)) {
      e.customerEmail = 'Valid email required';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleChange = (field) => (e) => {
    setForm(prev => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: null }));
  };

  const handleCounterOrder = async () => {
    setLoading(true);
    try {
      const res = await ordersApi.create({
        ...form,
        paymentMethod: 'counter',
        items: cartItems.map(i => ({
          menuItemId: i.menuItem.id,
          quantity: i.quantity,
          removedIngredients: i.removedIngredients,
        })),
      });
      clearCart();
      onClose();
      navigate(`/order/${res.data.data.orderReference}`);
    } catch {
      showToast('Failed to place order. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectCard = async () => {
    setLoading(true);
    try {
      const amountInCents = Math.round(parseFloat(cartTotal) * 100);
      const res = await paymentsApi.createIntent(amountInCents);
      setClientSecret(res.data.data.clientSecret);
      setStep(3);
    } catch {
      showToast('Could not start payment. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const stepTitle = () => {
    if (step === 1) return 'Your Details';
    if (step === 2) return 'Payment Method';
    return 'Pay with Card';
  };

  return (
    <div onClick={onClose} style={modalOverlay}>
      <div onClick={e => e.stopPropagation()} style={modalBox}>

        {/* Header */}
        <div style={modalHeader}>
          <h3 style={{ color: 'var(--color-white)', margin: 0 }}>
            {stepTitle()}
          </h3>
          <button onClick={onClose} style={closeBtn}>✕</button>
        </div>

        {/* Step bar — 3 steps total */}
        <StepBar current={step} total={3} />

        <div style={{ padding: '1.5rem' }}>

          {/* ── Step 1: Customer details ── */}
          {step === 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {[
                { field: 'customerName', label: 'Full Name *', type: 'text', placeholder: 'Your name' },
                { field: 'customerEmail', label: 'Email Address *', type: 'email', placeholder: 'your@email.com' },
                { field: 'customerPhone', label: 'Phone Number (optional)', type: 'tel', placeholder: '+353 ...' },
              ].map(({ field, label, type, placeholder }) => (
                <div key={field}>
                  <label style={fieldLabel}>{label}</label>
                  <input
                    type={type}
                    placeholder={placeholder}
                    value={form[field]}
                    onChange={handleChange(field)}
                    style={{
                      ...inputStyle,
                      borderColor: errors[field] ? '#dc2626' : '#e5e7eb',
                    }}
                  />
                  {errors[field] && <p style={errorText}>{errors[field]}</p>}
                </div>
              ))}

              <div>
                <label style={fieldLabel}>Special Instructions (optional)</label>
                <textarea
                  placeholder="Any allergies or special requests..."
                  value={form.specialInstructions}
                  onChange={handleChange('specialInstructions')}
                  rows={3}
                  style={{
                    ...inputStyle,
                    resize: 'vertical', borderColor: '#e5e7eb',
                  }}
                />
              </div>

              <button
                style={primaryBtn}
                onClick={() => { if (validate()) setStep(2); }}
              >
                Next →
              </button>
            </div>
          )}

          {/* ── Step 2: Choose payment method ── */}
          {step === 2 && (
            <div>
              <OrderSummary cartItems={cartItems} cartTotal={cartTotal} />

              <h4 style={{
                color: 'var(--color-primary)', marginBottom: '1rem',
              }}>
                How would you like to pay?
              </h4>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

                {/* Pay at counter */}
                <button
                  onClick={handleCounterOrder}
                  disabled={loading}
                  style={{
                    padding: '1.25rem',
                    border: '2px solid var(--color-primary)',
                    borderRadius: 'var(--border-radius-lg)',
                    background: 'var(--color-white)',
                    cursor: loading ? 'not-allowed' : 'pointer',
                    textAlign: 'left', width: '100%',
                    opacity: loading ? 0.7 : 1,
                    transition: 'border-color 0.2s',
                  }}
                >
                  <div style={{ fontSize: '1.5rem', marginBottom: '4px' }}>💵</div>
                  <div style={{
                    fontWeight: 700, color: 'var(--color-primary)',
                    marginBottom: '2px',
                  }}>
                    Pay at Counter
                  </div>
                  <div style={{ fontSize: '0.85rem', color: '#6b7280' }}>
                    Place your order now and pay when you collect
                  </div>
                </button>

                {/* Pay with card */}
                <button
                  onClick={handleSelectCard}
                  disabled={loading}
                  style={{
                    padding: '1.25rem',
                    border: '2px solid var(--color-highlight)',
                    borderRadius: 'var(--border-radius-lg)',
                    background: 'var(--color-white)',
                    cursor: loading ? 'not-allowed' : 'pointer',
                    textAlign: 'left', width: '100%',
                    opacity: loading ? 0.7 : 1,
                    transition: 'border-color 0.2s',
                  }}
                >
                  <div style={{ fontSize: '1.5rem', marginBottom: '4px' }}>💳</div>
                  <div style={{
                    fontWeight: 700, color: 'var(--color-primary)',
                    marginBottom: '2px',
                  }}>
                    Pay with Card
                  </div>
                  <div style={{ fontSize: '0.85rem', color: '#6b7280' }}>
                    Secure payment via Stripe
                  </div>
                </button>
              </div>

              {loading && (
                <p style={{
                  textAlign: 'center', color: '#6b7280',
                  marginTop: '1rem', fontSize: '0.9rem',
                }}>
                  Setting up payment...
                </p>
              )}

              <button
                onClick={() => setStep(1)}
                disabled={loading}
                style={{
                  marginTop: '1rem', background: 'none',
                  border: 'none', color: '#6b7280',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  fontSize: '0.9rem', width: '100%', padding: '8px',
                }}
              >
                ← Back
              </button>
            </div>
          )}

          {/* ── Step 3: Stripe payment form ── */}
          {step === 3 && clientSecret && (
            <Elements
              stripe={stripePromise}
              options={{
                clientSecret,
                appearance: {
                  theme: 'stripe',
                  variables: {
                    colorPrimary: '#1a1a2e',
                    colorBackground: '#ffffff',
                    colorText: '#2d2d2d',
                    colorDanger: '#dc2626',
                    fontFamily: 'Inter, sans-serif',
                    borderRadius: '8px',
                  },
                },
              }}
            >
              <StripePaymentForm
                customerData={form}
                onBack={() => {
                  setClientSecret(null);
                  setStep(2);
                }}
              />
            </Elements>
          )}

          {/* Loading state while fetching client secret */}
          {step === 3 && !clientSecret && (
            <div style={{
              textAlign: 'center', padding: '3rem',
              color: '#9ca3af',
            }}>
              Setting up secure payment...
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default CheckoutModal;