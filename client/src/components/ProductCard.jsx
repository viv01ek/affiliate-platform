export default function ProductCard({ product }) {
  const price =
    product.price !== null && product.price !== undefined
      ? new Intl.NumberFormat(undefined, {
          style: 'currency',
          currency: product.currency,
        }).format(Number(product.price))
      : null

  return (
    <div className="bg-white rounded-xl shadow overflow-hidden flex flex-col">
      {product.imageUrl ? (
        <img
          src={product.imageUrl}
          alt={product.title}
          loading="lazy"
          className="h-40 w-full object-cover"
        />
      ) : (
        <div className="h-40 bg-gray-200 flex items-center justify-center text-5xl text-gray-400">
          {product.title.charAt(0)}
        </div>
      )}

      <div className="p-4 flex flex-col gap-1 flex-1">
        {product.category && (
          <span className="text-xs font-medium text-blue-600">{product.category.name}</span>
        )}
        <h2 className="font-semibold leading-snug">{product.title}</h2>
        {product.description && (
          <p className="text-sm text-gray-600 line-clamp-2">{product.description}</p>
        )}
        <div className="mt-auto pt-3 flex items-center justify-between">
          <span className="font-bold">{price}</span>
          <span className="text-xs text-gray-400">{product.provider.name}</span>
        </div>
      </div>
    </div>
  )
}
