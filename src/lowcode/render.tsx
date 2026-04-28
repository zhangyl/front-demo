import type { FormElement } from "./types";

export function renderElementPreview(
  el: FormElement,
  value: unknown,
  onChange: (next: unknown) => void
) {
  const commonProps = {
    placeholder: el.props.placeholder,
    readOnly: (el.props as any).readOnly ?? false,
    required: (el.props as any).required ?? false
  };

  switch (el.type) {
    case "SingleText": {
      const v = typeof value === "string" ? value : "";
      return (
        <input
          className="input"
          type="text"
          value={v}
          maxLength={el.props.maxLength}
          {...commonProps}
          onChange={(e) => onChange(e.target.value)}
        />
      );
    }
    case "MultiText": {
      const v = typeof value === "string" ? value : "";
      return (
        <textarea
          className="textarea"
          value={v}
          maxLength={el.props.maxLength}
          {...commonProps}
          onChange={(e) => onChange(e.target.value)}
        />
      );
    }
    case "NumberText": {
      const v = typeof value === "number" ? value : value === "" ? "" : NaN;
      return (
        <input
          className="input"
          type="number"
          value={Number.isNaN(v as number) ? "" : (v as any)}
          {...commonProps}
          onChange={(e) => {
            const raw = e.target.value;
            onChange(raw === "" ? "" : Number(raw));
          }}
        />
      );
    }
    case "SingleDate": {
      const v = typeof value === "string" ? value : "";
      return (
        <input
          className="input"
          type="text"
          value={v}
          placeholder={el.props.placeholder}
          readOnly={(el.props as any).readOnly ?? false}
          required={(el.props as any).required ?? false}
          onChange={(e) => onChange(e.target.value)}
        />
      );
    }
    default:
      return null;
  }
}

