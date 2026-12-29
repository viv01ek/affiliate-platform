import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import AffiliateLinkBox from '../components/AffiliateLinkBox.jsx'
import SharePanel from '../components/SharePanel.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { api } from '../services/api.js'
import { formatPrice } from '../utils/formatPrice.js'

export default function ProductDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const [product, setProduct] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    setProduct(null)
    setError('')

    api
      .get(`/products/${id}`)
      .then((data) => {
        if (!cancelled) setProduct(data.product)
      })
      .catch((err) => {
        if (!cancelled) setError(err.message)
      })

    return () => {
      cancelled = true
    }
  }, [id])

  const shareUrl = `${window.location.origin}/products/${id}`

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-3xl mx-auto p-6 space-y-4">
        <Link to="/" className="text-sm text-blue-600 underline">
          &larr; Back to Baby
        </Link>

        {error && <p className="text-red-600">{error}</p>}
        {!product && !error && <p className="text-gray-500">Loading...</p>}

        {product && (
          <div className="bg-white rounded-xl shadow overflow-hidden md:flex">
            <div className="md:w-1/2">
              {product.imageUrl ? (
                <img src={product.imageUrl} alt={product.title} className="w-full h-64 md:h-full object-cover" />
              ) : (
                <div className="w-full h-64 md:h-full bg-gray-200 flex items-center justify-center text-7xl text-gray-400">
                  {product.title.charAt(0)}
                </div>
              )}
            </div>

            <div className="p-6 md:w-1/2 space-y-4">
              {product.category && (
                <span className="text-xs font-medium text-blue-600">{product.category.name}</span>
              )}
              <h1 className="text-2xl font-bold leading-snug">{product.title}</h1>

              <p className="text-2xl font-bold">{formatPrice(product.price, product.currency)}</p>

              {product.description && <p className="text-gray-700">{product.description}</p>}

              <p className="text-sm text-gray-400">Sold via {product.provider.name}</p>

              <hr />

              {user ? (
                <AffiliateLinkBox key={product.id} productId={product.id} title={product.title} />
              ) : (
                <>
                  <SharePanel url={shareUrl} title={product.title} />
                  <p className="text-sm text-gray-500">
                    <Link to="/login" className="text-blue-600 underline">Log in</Link> to create your own
                    affiliate link for this product.
                  </p>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
