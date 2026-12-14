import { CircleAlert, Star } from "lucide-react";
import { ratings, type Rating } from "@/lib/customer/contract";

const descriptions = ["Sangat buruk", "Buruk", "Cukup", "Baik", "Sangat baik"];

export function RatingField({ name, label, value, onChange, error, large }: {
  name: string;
  label: string;
  value?: Rating;
  onChange: (rating: Rating) => void;
  error?: string;
  large?: boolean;
}) {
  return (
    <fieldset className={large ? "rating-field rating-large" : "rating-field"}
      aria-describedby={error ? `${name}-error` : undefined}>
      <legend>{label}</legend>
      <div className="rating-options">
        {ratings.map((score) => (
          <label key={score} className="rating-option">
            <input type="radio" name={name} value={score}
              aria-label={`${score} bintang · ${descriptions[score - 1]}`}
              checked={value === score} onChange={() => onChange(score)} />
            <span aria-hidden="true"><Star size={large ? 23 : 16} /><small>{score}</small></span>
          </label>
        ))}
      </div>
      {large && <div className="rating-caption"><span>Sangat buruk</span><span>Sangat baik</span></div>}
      {error && <p className="field-error" id={`${name}-error`}><CircleAlert size={15} aria-hidden="true" />{error}</p>}
    </fieldset>
  );
}
