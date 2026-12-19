"use client";

import { Building2, ChevronDown, CreditCard, QrCode } from "lucide-react";
import Image from "next/image";
import { useId, useState, useSyncExternalStore } from "react";
import { paymentMethods, virtualAccountBanks, type PaymentMethod, type VirtualAccountBank } from "@/config/subscription";

const methodIcons = { qris: QrCode, bank: Building2, card: CreditCard };
const methods = Object.keys(paymentMethods) as PaymentMethod[];
const bankOptions = Object.keys(virtualAccountBanks) as VirtualAccountBank[];
const subscribeToHydration = () => () => {};

export function CheckoutPaymentMethods() {
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>();
  const [selectedBank, setSelectedBank] = useState<VirtualAccountBank>();
  const hydrated = useSyncExternalStore(subscribeToHydration, () => true, () => false);
  const bankPanelId = useId();
  const bankPanelOpen = selectedMethod === "bank";

  return (
    <fieldset className="checkout-methods" aria-describedby="payment-preview-note" disabled={!hydrated}>
      <legend>Metode pembayaran</legend>
      <div className="checkout-method-list">
        {methods.map((method) => {
          const Icon = methodIcons[method];
          const hasBanks = method === "bank";
          return (
            <div className="checkout-method-option" data-selected={selectedMethod === method} key={method}>
              <label className="checkout-method-card">
                <input
                  type="radio"
                  name="paymentMethod"
                  value={method}
                  checked={selectedMethod === method}
                  onChange={() => setSelectedMethod(method)}
                  aria-controls={hasBanks ? bankPanelId : undefined}
                  required
                />
                <span className="checkout-method-icon"><Icon size={19} aria-hidden="true" /></span>
                <span className="checkout-method-label">{paymentMethods[method].label}</span>
                {hasBanks && <ChevronDown className="checkout-bank-chevron" size={18} aria-hidden="true" />}
              </label>
              {hasBanks && (
                <div className="checkout-bank-panel" id={bankPanelId} data-open={bankPanelOpen} aria-hidden={!bankPanelOpen} inert={!bankPanelOpen}>
                  <div className="checkout-bank-panel-inner">
                    <fieldset className="checkout-bank-fieldset" disabled={!bankPanelOpen}>
                      <legend>Pilih bank</legend>
                      <div className="checkout-bank-list">
                        {bankOptions.map((code) => {
                          const bank = virtualAccountBanks[code];
                          return (
                            <label className="checkout-bank-card" key={code}>
                              <input
                                type="radio"
                                name="virtualAccountBank"
                                value={code}
                                checked={selectedBank === code}
                                onChange={() => setSelectedBank(code)}
                                required={bankPanelOpen}
                              />
                              <span className="checkout-bank-logo">
                                <Image src={bank.logo} alt="" width={72} height={28} unoptimized />
                              </span>
                              <span>{bank.label}</span>
                            </label>
                          );
                        })}
                      </div>
                    </fieldset>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}
