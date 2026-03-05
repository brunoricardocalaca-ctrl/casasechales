import React from 'react';

interface SwitchProps {
    checked: boolean;
    onChange: (checked: boolean) => void;
    label?: string;
    description?: string;
    loading?: boolean;
    disabled?: boolean;
}

export const Switch: React.FC<SwitchProps> = ({
    checked,
    onChange,
    label,
    description,
    loading,
    disabled
}) => {
    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
                onClick={() => !disabled && !loading && onChange(!checked)}
                style={{
                    width: '44px',
                    height: '24px',
                    backgroundColor: checked ? 'var(--success)' : 'rgba(255,255,255,0.1)',
                    borderRadius: '12px',
                    position: 'relative',
                    cursor: disabled || loading ? 'not-allowed' : 'pointer',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    display: 'flex',
                    alignItems: 'center',
                    padding: '2px',
                    opacity: disabled ? 0.5 : 1,
                    boxShadow: checked ? '0 0 10px rgba(34, 197, 94, 0.3)' : 'none'
                }}
            >
                <div
                    style={{
                        width: '20px',
                        height: '20px',
                        backgroundColor: '#fff',
                        borderRadius: '50%',
                        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                        transform: checked ? 'translateX(20px)' : 'translateX(0)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                    }}
                >
                    {loading && (
                        <span className="loader" style={{ width: '12px', height: '12px', border: '2px solid var(--accent-primary)', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
                    )}
                </div>
            </div>
            {(label || description) && (
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    {label && <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>{label}</span>}
                    {description && <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{description}</span>}
                </div>
            )}
        </div>
    );
};
