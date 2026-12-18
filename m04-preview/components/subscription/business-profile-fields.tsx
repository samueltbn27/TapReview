"use client";

import { useState } from "react";

type BusinessProfileFieldsProps =
  | { mode: "checkout" }
  | { mode?: "registration"; email?: string; businessName?: string };

export function BusinessProfileFields(props: BusinessProfileFieldsProps) {
  const checkout = props.mode === "checkout";
  const [emailValue, setEmail] = useState(checkout ? "" : props.email ?? "");
  const [nameValue, setName] = useState(checkout ? "" : props.businessName ?? "");

  return (
    <>
      <label className="subscription-field">
        Email bisnis
        <input
          name="email"
          type="email"
          value={emailValue}
          onChange={(event) => setEmail(event.target.value)}
          placeholder={checkout ? undefined : "demo@contoh.test"}
          autoComplete={checkout ? "off" : "email"}
          maxLength={254}
          required
        />
      </label>
      <label className="subscription-field">
        Nama bisnis
        <input
          name="businessName"
          value={nameValue}
          onChange={(event) => setName(event.target.value)}
          placeholder={checkout ? undefined : "Kedai Contoh"}
          autoComplete={checkout ? "off" : "organization"}
          minLength={2}
          maxLength={100}
          required
        />
      </label>
    </>
  );
}
