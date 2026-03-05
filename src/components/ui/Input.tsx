import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
    ({ label, error, className = '', ...props }, ref) => {
        return (
            <div className={`input-group ${className}`} style={{ marginBottom: '16px' }}>
                {label && <label>{label}</label>}
                <input ref={ref} {...props} style={{ borderColor: error ? 'var(--danger)' : undefined }} />
                {error && <span style={{ color: 'var(--danger)', fontSize: '0.8rem', marginTop: '4px', display: 'block' }}>{error}</span>}
            </div>
        );
    }
);
Input.displayName = 'Input';
