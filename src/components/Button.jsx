import React from 'react';
import { motion } from 'framer-motion';

export default function Button({
  children, variant = 'primary', size = 'md',
  onClick, disabled = false, className = '', icon: Icon, ...props
}) {
  const base = 'inline-flex items-center justify-center gap-2 font-display font-bold tracking-wider transition-all duration-200 cursor-pointer select-none disabled:opacity-40 disabled:cursor-not-allowed';

  const sizes = {
    sm: 'px-3 py-1.5',
    md: 'px-5 py-2.5',
    lg: 'px-7 py-3.5',
    xl: 'px-10 py-4',
  };

  const variants = {
    primary: {
      style: {
        background: 'linear-gradient(135deg, #DC2626, #B91C1C)',
        border: '1px solid #DC2626',
        color: '#F1F1F3',
        borderRadius: 3,
        fontSize: '0.65rem',
        letterSpacing: '0.14em',
      },
      hover: { boxShadow: '0 0 16px #DC262655, 0 0 32px #DC262622', scale: 1.01 },
    },
    secondary: {
      style: {
        background: 'transparent',
        border: '1px solid #1C1E2C',
        color: '#8A8C9A',
        borderRadius: 3,
        fontSize: '0.65rem',
        letterSpacing: '0.14em',
      },
      hover: { borderColor: '#DC262644', color: '#F1F1F3' },
    },
    cyan: {
      style: {
        background: 'rgba(34,211,238,0.08)',
        border: '1px solid #22D3EE44',
        color: '#22D3EE',
        borderRadius: 3,
        fontSize: '0.65rem',
        letterSpacing: '0.14em',
      },
      hover: { boxShadow: '0 0 12px #22D3EE33' },
    },
    danger: {
      style: {
        background: 'transparent',
        border: '1px solid #DC262644',
        color: '#F87171',
        borderRadius: 3,
        fontSize: '0.65rem',
        letterSpacing: '0.14em',
      },
      hover: { background: 'rgba(220,38,38,0.1)', boxShadow: '0 0 10px #DC262633' },
    },
    ghost: {
      style: {
        background: 'transparent',
        border: '1px solid transparent',
        color: '#3D3F50',
        borderRadius: 3,
        fontSize: '0.65rem',
        letterSpacing: '0.14em',
      },
      hover: { color: '#F1F1F3', borderColor: '#1C1E2C' },
    },
  };

  const v = variants[variant] || variants.primary;

  return (
    <motion.button
      className={`${base} ${sizes[size] || sizes.md} ${className}`}
      style={v.style}
      whileHover={disabled ? {} : v.hover}
      whileTap={disabled ? {} : { scale: 0.97 }}
      onClick={onClick}
      disabled={disabled}
      {...props}
    >
      {Icon && <Icon size={12} strokeWidth={2} />}
      {children}
    </motion.button>
  );
}
