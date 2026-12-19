"use client";

import Link from "next/link";
import { useState } from "react";
import type { ChangeEvent, FormEvent, ReactNode } from "react";
import Button from "@/components/ui/Button";
import ProductImage from "@/components/ui/ProductImage";
import { useCart } from "@/hooks/useCart";
import {
  NIGERIAN_STATES,
  getZoneIdForState,
  validateCheckoutInput,
} from "@/utils/checkout";
import type { FieldErrors } from "@/utils/checkout";
import { formatNaira } from "@/utils/money";
import type { DeliveryZone } from "@/types/product";
import Select from "@/components/ui/Select";

const inputClass =
  "mt-2 h-12 w-full rounded-lg border border-noir/30 bg-transparent px-4 text-base";

type FieldProps = {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
};

function Field({ id, label, error, children }: FieldProps) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm text-wine">
          {error}
        </p>
      )}
    </div>
  );
}

const fieldOrder = [
  "name",
  "email",
  "phone",
  "line1",
  "city",
  "state",
] as const;

export default function CheckoutForm({ zones }: { zones: DeliveryZone[] }) {
  const { items, ready, subtotal } = useCart();
  const [values, setValues] = useState({
    name: "",
    email: "",
    phone: "",
    line1: "",
    city: "",
    state: "",
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function update(field: keyof typeof values) {
    return (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      setValues((current) => ({ ...current, [field]: event.target.value }));
    };
  }

  function fieldProps(field: keyof typeof values) {
    return {
      id: `checkout-${field}`,
      "aria-invalid": errors[field] ? true : undefined,
      "aria-describedby": errors[field] ? `checkout-${field}-error` : undefined,
    };
  }

  if (!ready) {
    return (
      <p className="py-20 text-center text-noir/70" role="status">
        Loading your cart&hellip;
      </p>
    );
  }

  if (items.length === 0) {
    return (
      <div className="py-20 text-center">
        <p className="font-display text-3xl">Your cart is empty</p>
        <p className="mt-3 text-noir/70">
          Add something to your cart to check out.
        </p>
        <div className="mt-8">
          <Button href="/shop">Shop the collection</Button>
        </div>
      </div>
    );
  }

  const zone = values.state
    ? zones.find((entry) => entry.id === getZoneIdForState(values.state))
    : undefined;
  const deliveryFee = zone?.fee ?? null;
  const total = deliveryFee === null ? null : subtotal + deliveryFee;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    const result = validateCheckoutInput({
      items: items.map(({ productId, quantity }) => ({ productId, quantity })),
      contact: { name: values.name, email: values.email, phone: values.phone },
      address: {
        line1: values.line1,
        city: values.city,
        state: values.state,
      },
    });

    if (!result.ok) {
      setErrors(result.errors);
      if (result.errors.items) setFormError(result.errors.items);
      const first = fieldOrder.find((field) => result.errors[field]);
      if (first) document.getElementById(`checkout-${first}`)?.focus();
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(result.data),
      });

      const data = (await response.json()) as {
        authorizationUrl?: string;
        error?: string;
        fieldErrors?: FieldErrors;
      };

      if (!response.ok || !data.authorizationUrl) {
        setFormError(data.error ?? "Something went wrong. Please try again.");
        if (data.fieldErrors) setErrors(data.fieldErrors);
        setSubmitting(false);
        return;
      }

      // Keep the button disabled while the browser leaves for Paystack.
      window.location.assign(data.authorizationUrl);
    } catch {
      setFormError(
        "We could not reach the server. Check your connection and try again.",
      );
      setSubmitting(false);
    }
  }

  return (
    <div className="grid gap-12 lg:grid-cols-[1fr_24rem]">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-10 lg:order-first"
      >
        <fieldset className="space-y-5">
          <legend className="font-display text-2xl">Contact</legend>
          <Field id="checkout-name" label="Full name" error={errors.name}>
            <input
              {...fieldProps("name")}
              type="text"
              autoComplete="name"
              value={values.name}
              onChange={update("name")}
              className={inputClass}
            />
          </Field>
          <Field id="checkout-email" label="Email" error={errors.email}>
            <input
              {...fieldProps("email")}
              type="email"
              autoComplete="email"
              value={values.email}
              onChange={update("email")}
              className={inputClass}
            />
          </Field>
          <Field id="checkout-phone" label="Phone number" error={errors.phone}>
            <input
              {...fieldProps("phone")}
              type="tel"
              autoComplete="tel"
              value={values.phone}
              onChange={update("phone")}
              className={inputClass}
            />
          </Field>
        </fieldset>

        <fieldset className="space-y-5">
          <legend className="font-display text-2xl">Delivery address</legend>
          <Field id="checkout-line1" label="Address" error={errors.line1}>
            <input
              {...fieldProps("line1")}
              type="text"
              autoComplete="address-line1"
              value={values.line1}
              onChange={update("line1")}
              className={inputClass}
            />
          </Field>
          <Field id="checkout-city" label="City or town" error={errors.city}>
            <input
              {...fieldProps("city")}
              type="text"
              autoComplete="address-level2"
              value={values.city}
              onChange={update("city")}
              className={inputClass}
            />
          </Field>
          <Field id="checkout-state" label="State" error={errors.state}>
            <Select
              id="checkout-state"
              label="State"
              className="mt-2"
              value={values.state}
              onChange={(state) =>
                setValues((current) => ({ ...current, state }))
              }
              placeholder="Choose your state"
              options={NIGERIAN_STATES.map((state) => ({
                value: state,
                label: state,
              }))}
              invalid={Boolean(errors.state)}
              describedBy={errors.state ? "checkout-state-error" : undefined}
            />
          </Field>
          {zone && (
            <p className="text-sm text-noir/70" role="status">
              Delivery zone: {zone.name} ({formatNaira(zone.fee)})
            </p>
          )}
        </fieldset>

        {formError && (
          <p
            role="alert"
            className="rounded-lg border border-wine p-4 text-sm text-wine"
          >
            {formError}{" "}
            <Link href="/cart" className="underline underline-offset-4">
              Review cart
            </Link>
          </p>
        )}

        <div className="space-y-3">
          <Button
            type="submit"
            disabled={submitting}
            className="w-full sm:w-auto"
          >
            {submitting
              ? "Redirecting to Paystack…"
              : total === null
                ? "Pay with Paystack"
                : `Pay ${formatNaira(total)} with Paystack`}
          </Button>
          <p className="text-sm text-noir/70">
            Test mode: no real money is charged. Use Paystack&rsquo;s test card
            details on the next screen.
          </p>
        </div>
      </form>

      <aside
        aria-labelledby="checkout-summary"
        className="order-first h-fit bg-noir/5 p-6 lg:sticky lg:top-24 lg:order-last"
      >
        <h2 id="checkout-summary" className="text-2xl">
          Order summary
        </h2>
        <ul className="mt-6 divide-y divide-noir/15">
          {items.map((item) => (
            <li key={item.productId} className="flex gap-4 py-4">
              <div className="relative h-20 w-16 shrink-0 overflow-hidden bg-plum">
                <ProductImage src={item.image} alt="" sizes="64px" compact />
              </div>
              <div className="flex flex-1 justify-between gap-3 text-sm">
                <div>
                  <p className="font-medium">{item.name}</p>
                  <p className="text-noir/70">Qty {item.quantity}</p>
                </div>
                <p>{formatNaira(item.price * item.quantity)}</p>
              </div>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-2 border-t border-noir/15 pt-4 text-sm">
          <div className="flex justify-between">
            <dt>Subtotal</dt>
            <dd>{formatNaira(subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt>Delivery</dt>
            <dd>
              {deliveryFee === null
                ? "Choose your state"
                : formatNaira(deliveryFee)}
            </dd>
          </div>
          <div className="flex justify-between border-t border-noir/15 pt-3 text-base font-medium">
            <dt>Total</dt>
            <dd>{total === null ? "-" : formatNaira(total)}</dd>
          </div>
        </dl>
      </aside>
    </div>
  );
}
