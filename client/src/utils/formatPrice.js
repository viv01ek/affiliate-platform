export function formatPrice(price, currency) {
  if (price === null || price === undefined) return null
  return new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(Number(price))
}

// For amounts stored as whole cents, e.g. 236 -> $2.36
export function formatMinor(minor, currency) {
  return new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(minor / 100)
}
