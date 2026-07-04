import Link from "next/link";

type AuthField = {
  label: string;
  type?: string;
  placeholder: string;
};

export function AuthForm({
  title,
  description,
  fields,
  buttonText,
  footerText,
  footerHref,
  footerLinkText
}: {
  title: string;
  description: string;
  fields: AuthField[];
  buttonText: string;
  footerText: string;
  footerHref: string;
  footerLinkText: string;
}) {
  return (
    <div className="mx-auto max-w-md rounded-lg border border-line bg-white p-6 shadow-panel">
      <h1 className="text-2xl font-bold text-ink">{title}</h1>
      <p className="mt-2 text-sm leading-6 text-muted">{description}</p>
      <form className="mt-6 space-y-4">
        {fields.map((field) => (
          <label key={field.label} className="block text-sm font-semibold text-ink">
            {field.label}
            <input
              className="focus-ring mt-2 w-full rounded-md border border-line bg-slate-50 px-3 py-2.5 text-sm"
              type={field.type ?? "text"}
              placeholder={field.placeholder}
            />
          </label>
        ))}
        <button
          type="button"
          className="focus-ring w-full rounded-md bg-brand-600 px-4 py-2.5 font-semibold text-white hover:bg-brand-700"
        >
          {buttonText}
        </button>
      </form>
      <p className="mt-5 text-center text-sm text-muted">
        {footerText}
        <Link href={footerHref} className="font-semibold text-brand-700 hover:text-brand-600">
          {footerLinkText}
        </Link>
      </p>
    </div>
  );
}
