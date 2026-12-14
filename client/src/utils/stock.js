// Stock label for a product (from the "stock" column of the import file).
// "in stock", "IN-STOCK", "instock" … → "In Stock". Any other text is kept as typed. Blank → no label.
export const cleanStock = v => {
 const t = String(v ?? '').replace(/\s+/g, ' ').trim();
 if (!t) return '';
 if (t.toLowerCase().replace(/[^a-z]/g, '') === 'instock') return 'In Stock';
 return t.slice(0, 40);
};
// " (In Stock)" to put after a product name — empty when there is no stock label
export const stockTag = p => (p?.stock ? ` (${p.stock})` : '');
