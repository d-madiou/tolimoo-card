import { Fragment, useState } from "react";
import type { Details } from "../templates/card";

import {
  formatDate,
  formatTime,
  fields,
  today,
  validate,
} from "../lib/details";
export function DetailsForm({
  data,
  update,
  next,
  admin = false,
}: {
  data: Details;
  update: (data: Details) => void;
  next: () => void;
  admin?: boolean;
}) {
  const [touched, setTouched] = useState<
    Partial<Record<keyof Details, boolean>>
  >({});
  const [submitted, setSubmitted] = useState(false);
  return (
    <form
      noValidate
      className="mt-4 grid flex-1 grid-cols-2 content-start gap-x-3 gap-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        setSubmitted(true);
        const invalid = fields.find((field) =>
          validate(field, data[field.key], admin),
        );
        if (invalid) document.getElementById(invalid.key)?.focus();
        else next();
      }}
    >
      {fields.map((field) => {
        const { key, label, limit, optional, type } = field;
        const error =
          (submitted || touched[key]) && validate(field, data[key], admin);
        const props = {
          id: key,
          name: key,
          value: data[key],
          required: !optional,
          maxLength: limit,
          "aria-invalid": !!error,
          "aria-describedby": error ? key + "-error" : undefined,
          onChange: (
            e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
          ) => update({ ...data, [key]: e.target.value }),
          onBlur: () =>
            setTouched((previous) => ({ ...previous, [key]: true })),
          className: "field",
        };
        return (
          <Fragment key={key}>
            <div className={type ? "min-w-0" : "col-span-2"}>
              <label className="mb-2 block text-button" htmlFor={key}>
                {label}
                {optional && <span className="text-small"> (facultatif)</span>}
              </label>
              {key === "message" ? (
                <textarea {...props} rows={3} />
              ) : (
                <input
                  {...props}
                  type={type ?? "text"}
                  min={type === "date" && !admin ? today() : undefined}
                />
              )}
              {error && (
                <p role="alert" className="mt-1 text-small" id={key + "-error"}>
                  {error}
                </p>
              )}
            </div>
            {key === "time" && data.date.length === 10 && data.time && (
              <p className="col-span-2 text-small">
                {formatDate(data.date)} à {formatTime(data.time)}
              </p>
            )}
          </Fragment>
        );
      })}
      <div className="step-action col-span-2">
        <button type="submit" className="action primary-action w-full">
          {admin ? "Enregistrer la correction" : "Voir mon aperçu"}
        </button>
      </div>
    </form>
  );
}
