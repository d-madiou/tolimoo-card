import { Fragment, useState } from "react";
import type { Details } from "../templates/card";

import {
  formatDate,
  formatTime,
  pageFields,
  today,
  validate,
} from "../lib/details";
const examples: Partial<Details> = {
  bride: "Aïcha",
  groom: "Ali",
  venue: "Mairie de Kaloum",
  city: "Conakry",
  families: "Familles Diallo et Camara",
  message: "Nous serons heureux de vous accueillir.",
};
export function DetailsForm({
  data,
  update,
  next,
  admin = false,
  page,
  originalDate,
}: {
  data: Details;
  update: (data: Details) => void;
  next: () => void;
  admin?: boolean;
  page?: 1 | 2;
  originalDate?: string;
}) {
  const fields = pageFields(page);
  const allowPast = admin || data.date === originalDate;
  const [touched, setTouched] = useState<
    Partial<Record<keyof Details, boolean>>
  >({});
  const [submitted, setSubmitted] = useState(false);
  return (
    <form
      noValidate
      className="mt-4 flex flex-1 flex-col gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        setSubmitted(true);
        const invalid = fields.find((field) =>
          validate(field, data[field.key], allowPast),
        );
        if (invalid) document.getElementById(invalid.key)?.focus();
        else next();
      }}
    >
      <div className="grid grid-cols-2 gap-x-3 gap-y-5">
        {fields.map((field) => {
          const { key, label, limit, optional, type } = field;
          const error =
            (submitted || touched[key]) &&
            validate(field, data[key], allowPast);
          const props = {
            id: key,
            name: key,
            value: data[key],
            required: !optional,
            maxLength: limit,
            placeholder: examples[key],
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
              <div
                className={
                  type ? "min-w-0 max-[359px]:col-span-2" : "col-span-2"
                }
              >
                <label
                  className="mb-2 flex flex-wrap items-baseline justify-between gap-x-2 text-button"
                  htmlFor={key}
                >
                  {label}
                  {optional && (
                    <span className="text-small tabular-nums">
                      {data[key].length
                        ? `${data[key].length} / ${limit}`
                        : "Facultatif"}
                    </span>
                  )}
                </label>
                {key === "message" ? (
                  <textarea {...props} rows={3} />
                ) : (
                  <input
                    {...props}
                    type={type ?? "text"}
                    min={
                      type === "date" && !admin && !originalDate
                        ? today()
                        : undefined
                    }
                  />
                )}
                {error && (
                  <p
                    role="alert"
                    className="mt-1 text-small"
                    id={key + "-error"}
                  >
                    {error}
                  </p>
                )}
              </div>
              {key === "time" && data.date.length === 10 && data.time && (
                <p className="col-span-2 rounded-small bg-neutral p-3 text-small">
                  {formatDate(data.date)} à {formatTime(data.time)}
                </p>
              )}
            </Fragment>
          );
        })}
      </div>
      <div className="step-action">
        <button type="submit" className="action primary-action w-full">
          {admin
            ? "Enregistrer la correction"
            : page === 1
              ? "Continuer"
              : originalDate
                ? "Choisir le modèle"
                : "Voir mon aperçu"}
        </button>
      </div>
    </form>
  );
}
