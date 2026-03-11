import React from 'react'

const VARIANT_CLASSES = {
  primary:
    'bg-indigo-600 text-white hover:bg-indigo-700 rounded-lg px-4 py-2 font-medium',
  secondary: 'border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg px-4 py-2',
  danger: 'bg-red-500 text-white hover:bg-red-600 rounded-lg px-4 py-2 font-medium',
}

export default function Button({ children, variant = 'primary', className = '', ...props }) {
  const base = 'inline-flex items-center justify-center gap-2 whitespace-nowrap'
  const variantClass = VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary

  return (
    <button
      type={props.type || 'button'}
      className={[base, variantClass, className].filter(Boolean).join(' ')}
      {...props}
    >
      {children}
    </button>
  )
}
