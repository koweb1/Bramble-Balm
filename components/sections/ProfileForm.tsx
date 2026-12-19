"use client";

import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import Button from "@/components/ui/Button";
import FormField, { inputClass } from "@/components/ui/FormField";
import { NIGERIAN_STATES } from "@/utils/checkout";
import type { ProfileErrors } from "@/utils/account";
import type { SavedAddress } from "@/types/user";
import Select from "@/components/ui/Select";

type Props = {
  initialName: string;
  initialAddress: SavedAddress | null;
};

export default function ProfileForm({ initialName, initialAddress }: Props) {
  const [values, setValues] = useState({
    name: initialName,
    phone: initialAddress?.phone ?? "",
    line1: initialAddress?.line1 ?? "",
    city: initialAddress?.city ?? "",
    state: initialAddress?.state ?? "",
  });
  const [errors, setErrors] = useState<ProfileErrors>({});
  const [formError, setFormError] = useState("");
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  function update(field: keyof typeof values) {
    return (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      setValues((current) => ({ ...current, [field]: event.target.value }));
      setSaved(false);
    };
  }

  function fieldProps(field: keyof typeof values) {
    return {
      id: `profile-${field}`,
      "aria-invalid": errors[field] ? true : undefined,
      "aria-describedby": errors[field] ? `profile-${field}-error` : undefined,
    };
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setFormError("");
    setSaved(false);
    setErrors({});

    try {
      const response = await fetch("/api/account", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name,
          address: {
            phone: values.phone,
            line1: values.line1,
            city: values.city,
            state: values.state,
          },
        }),
      });

      const data = (await response.json()) as {
        error?: string;
        fieldErrors?: ProfileErrors;
      };

      if (!response.ok) {
        setFormError(data.error ?? "Something went wrong. Please try again.");
        if (data.fieldErrors) setErrors(data.fieldErrors);
      } else {
        setSaved(true);
      }
    } catch {
      setFormError("We could not reach the server. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <FormField id="profile-name" label="Full name" error={errors.name}>
        <input
          {...fieldProps("name")}
          type="text"
          autoComplete="name"
          value={values.name}
          onChange={update("name")}
          className={inputClass}
        />
      </FormField>

      <h3 className="pt-4 font-display text-xl">Saved address (optional)</h3>

      <FormField id="profile-phone" label="Phone number" error={errors.phone}>
        <input
          {...fieldProps("phone")}
          type="tel"
          autoComplete="tel"
          value={values.phone}
          onChange={update("phone")}
          className={inputClass}
        />
      </FormField>
      <FormField id="profile-line1" label="Address" error={errors.line1}>
        <input
          {...fieldProps("line1")}
          type="text"
          autoComplete="address-line1"
          value={values.line1}
          onChange={update("line1")}
          className={inputClass}
        />
      </FormField>
      <FormField id="profile-city" label="City or town" error={errors.city}>
        <input
          {...fieldProps("city")}
          type="text"
          autoComplete="address-level2"
          value={values.city}
          onChange={update("city")}
          className={inputClass}
        />
      </FormField>
      <FormField id="profile-state" label="State" error={errors.state}>
        <Select
          id="profile-state"
          label="State"
          className="mt-2"
          value={values.state}
          onChange={(state) => {
            setValues((current) => ({ ...current, state }));
            setSaved(false);
          }}
          placeholder="Choose your state"
          options={NIGERIAN_STATES.map((state) => ({
            value: state,
            label: state,
          }))}
          invalid={Boolean(errors.state)}
          describedBy={errors.state ? "profile-state-error" : undefined}
        />
      </FormField>

      {formError && (
        <p role="alert" className="text-sm text-wine">
          {formError}
        </p>
      )}
      {saved && (
        <p role="status" className="text-sm text-noir/80">
          Saved.
        </p>
      )}

      <Button type="submit" disabled={busy}>
        {busy ? "Saving…" : "Save changes"}
      </Button>
    </form>
  );
}
