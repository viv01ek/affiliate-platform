export function formatPrice(price, currency) {
  if (price === null || price === undefined) return null
  return new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(Number(price))
}
