interface FieldProps {
    label: string;
    error?: string[];
}

interface InputFieldProps extends FieldProps {
    value: string;
    onChange: (v: string) => void;
    placeholder?: string;
}

interface SelectFieldProps extends FieldProps {
    value: string;
    options: { value: string; label: string }[];
    onChange: (v: string) => void;
}

interface TextareaFieldProps extends FieldProps {
    value: string;
    onChange: (v: string) => void;
    placeholder?: string;
}

export function InputField({ label, value, onChange, error, placeholder }: InputFieldProps) {
    return (
        <div className="form-group">
            <label>{label}</label>
            <input className={`form-input ${error?.length ? 'form-input--error' : ''}`}
                value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
            {error?.map((e, i) => <span key={i} className="form-error">{e}</span>)}
        </div>
    );
}

export function SelectField({ label, value, options, onChange, error }: SelectFieldProps) {
    return (
        <div className="form-group">
            <label>{label}</label>
            <select className={`form-input ${error?.length ? 'form-input--error' : ''}`}
                value={value} onChange={(e) => onChange(e.target.value)}>
                <option value="">Select...</option>
                {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            {error?.map((e, i) => <span key={i} className="form-error">{e}</span>)}
        </div>
    );
}

export function TextareaField({ label, value, onChange, error, placeholder }: TextareaFieldProps) {
    return (
        <div className="form-group">
            <label>{label}</label>
            <textarea className={`form-input ${error?.length ? 'form-input--error' : ''}`}
                rows={3} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
            {error?.map((e, i) => <span key={i} className="form-error">{e}</span>)}
        </div>
    );
}
