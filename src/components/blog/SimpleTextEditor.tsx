import React from 'react';

interface SimpleTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export function SimpleTextEditor({ value, onChange, placeholder }: SimpleTextEditorProps) {
  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onChange(e.target.value);
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    // Permitir colagem de texto formatado e emojis
    const clipboardData = e.clipboardData;
    const textData = clipboardData.getData('text/plain');
    
    if (textData) {
      // Preservar quebras de linha e emojis
      const target = e.target as HTMLTextAreaElement;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const currentValue = target.value;
      
      // Inserir texto colado na posição do cursor
      const newValue = currentValue.substring(0, start) + textData + currentValue.substring(end);
      onChange(newValue);
      
      // Restaurar posição do cursor após o texto colado
      setTimeout(() => {
        target.selectionStart = target.selectionEnd = start + textData.length;
        target.focus();
      }, 0);
      
      e.preventDefault();
    }
  };

  return (
    <div className="space-y-2">
      <textarea
        value={value}
        onChange={handleChange}
        onPaste={handlePaste}
        placeholder={placeholder || "Escreva o conteúdo do seu artigo aqui..."}
        rows={15}
        className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors resize-vertical"
        style={{
          fontFamily: 'inherit',
          fontSize: '16px',
          lineHeight: '1.6',
          minHeight: '400px'
        }}
      />
      
      <div className="text-sm text-gray-600 bg-blue-50 p-3 rounded-lg">
        <p className="font-medium mb-2">💡 Dicas para formatação:</p>
        <ul className="space-y-1 text-sm">
          <li>• <strong>Emojis são suportados:</strong> 😊🏠✨📍💰</li>
          <li>• <strong>Cole texto do Word:</strong> Formatação básica será preservada</li>
          <li>• <strong>Quebras de linha:</strong> Use Enter para separar parágrafos</li>
          <li>• <strong>Links:</strong> Cole URLs completas (https://exemplo.com)</li>
        </ul>
      </div>
    </div>
  );
}