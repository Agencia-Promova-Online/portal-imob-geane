import { Imovel } from '../data/mockData';

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 0,
  }).format(value);
}

export function formatSalePrice(imovel: Pick<Imovel, 'valor' | 'valor_venda_na'>): string {
  return imovel.valor_venda_na ? 'Sob Consulta' : formatCurrency(imovel.valor);
}
