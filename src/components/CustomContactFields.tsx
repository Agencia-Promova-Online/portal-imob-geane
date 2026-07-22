import React from 'react';
import { ContactCustomFieldConfig } from '../contexts/ThemeContext';

interface CustomContactFieldsProps {
  fields: ContactCustomFieldConfig[];
  values: Record<string, string>;
  onChange: (fieldId: string, value: string) => void;
}

export function CustomContactFields({ fields, values, onChange }: CustomContactFieldsProps) {
  if (!fields.length) return null;

  const formatCurrencyBRL = (value: string) => {
    const digits = value.replace(/\D/g, '');
    if (!digits) return '';

    const amount = Number(digits) / 100;
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(amount);
  };

  return (
    <>
      {fields.map((field) => {
        const commonProps = {
          id: `custom-${field.id}`,
          name: field.id,
          value: values[field.id] || '',
          onChange: (
            e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
          ) => onChange(
            field.id,
            field.tipo === 'currency_brl' ? formatCurrencyBRL(e.target.value) : e.target.value
          ),
          required: field.obrigatorio,
          className: 'w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors'
        };

        return (
          <div key={field.id}>
            <label htmlFor={`custom-${field.id}`} className="block text-sm font-medium text-gray-700 mb-2">
              {field.nome}{field.obrigatorio ? ' *' : ''}
            </label>

            {field.tipo === 'textarea' ? (
              <textarea
                {...commonProps}
                rows={4}
                placeholder={field.nome}
              />
            ) : (
              <input
                {...commonProps}
                type={field.tipo === 'currency_brl' ? 'text' : field.tipo}
                inputMode={field.tipo === 'currency_brl' ? 'numeric' : field.tipo === 'number' ? 'decimal' : undefined}
                placeholder={field.tipo === 'currency_brl' ? 'R$ 0,00' : field.nome}
              />
            )}
          </div>
        );
      })}
    </>
  );
}
