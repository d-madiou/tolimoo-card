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
  back,
  next,
}: {
  data: Details;
  update: (data: Details) => void;
  back: () => void;
  next: () => void;
}) {
  const [touched, setTouched] = useState<
    Partial<Record<keyof Details, boolean>>
  >({});
  const [submitted, setSubmitted] = useState(false);
  return (
    <form
      noValidate
      className="mt-6 grid grid-cols-2 gap-x-3 gap-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        setSubmitted(true);
        const invalid = fields.find((field) =>
          validate(field, data[field.key]),
        );
        if (invalid) document.getElementById(invalid.key)?.focus();
        else next();
      }}
    >
      {fields.map((field) => {
        const { key, label, limit, optional, type } = field;
        const error = (submitted || touched[key]) && validate(field, data[key]);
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
                {optional && (
                  <span className="text-small text-muted"> (facultatif)</span>
                )}
              </label>
              {key === "message" ? (
                <textarea {...props} rows={3} />
              ) : (
                <input
                  {...props}
                  type={type ?? "text"}
                  min={type === "date" ? today() : undefined}
                />
              )}
              {error && (
                <p
                  role="alert"
                  className="mt-1 text-small text-error"
                  id={key + "-error"}
                >
                  {error}
                </p>
              )}
            </div>
            {key === "time" && data.date.length === 10 && data.time && (
              <p className="col-span-2 text-small text-muted">
                {formatDate(data.date)} à {formatTime(data.time)}
              </p>
            )}
          </Fragment>
        );
      })}
      <button type="submit" className="action primary-action col-span-2 mt-2">
        Voir mon aperçu
      </button>
      <button
        type="button"
        className="action col-span-2 text-primary"
        onClick={back}
      >
        Retour à la photo
      </button>
    </form>
  );
}
