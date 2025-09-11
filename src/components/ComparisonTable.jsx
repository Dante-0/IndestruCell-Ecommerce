import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { X, Plus } from 'lucide-react'
import { products } from '../data/products'

const ComparisonTable = () => {
  const [selectedProducts, setSelectedProducts] = useState([])
  const [showProductSelector, setShowProductSelector] = useState(false)

  const addProduct = (product) => {
    if (selectedProducts.length < 3 && !selectedProducts.find(p => p.id === product.id)) {
      setSelectedProducts([...selectedProducts, product])
    }
    setShowProductSelector(false)
  }

  const removeProduct = (productId) => {
    setSelectedProducts(selectedProducts.filter(p => p.id !== productId))
  }

  const availableProducts = products.filter(p => !selectedProducts.find(sp => sp.id === p.id))

  if (selectedProducts.length === 0) {
    return (
      <div className="text-center py-12">
        <h3 className="text-2xl font-bold mb-4">Compare Smartphones</h3>
        <p className="text-muted-foreground mb-6">
          Selecione até 3 produtos para comparar suas especificações lado a lado
        </p>
        <Button onClick={() => setShowProductSelector(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Adicionar Produto
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-2xl font-bold">Comparação de Produtos</h3>
        {selectedProducts.length < 3 && (
          <Button variant="outline" onClick={() => setShowProductSelector(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Adicionar Produto
          </Button>
        )}
      </div>

      {/* Seletor de Produtos */}
      {showProductSelector && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Selecionar Produto</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {availableProducts.slice(0, 6).map(product => (
                <div 
                  key={product.id}
                  className="border rounded-lg p-4 cursor-pointer hover:bg-muted/50 transition-colors"
                  onClick={() => addProduct(product)}
                >
                  <img 
                    src={product.images[0]} 
                    alt={product.name}
                    className="w-full h-32 object-cover rounded mb-2"
                  />
                  <h4 className="font-medium text-sm">{product.name}</h4>
                  <p className="text-xs text-muted-foreground">{product.brand}</p>
                </div>
              ))}
            </div>
            <Button 
              variant="outline" 
              className="mt-4"
              onClick={() => setShowProductSelector(false)}
            >
              Cancelar
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Tabela de Comparação */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              <th className="text-left p-4 border-b font-medium">Especificação</th>
              {selectedProducts.map(product => (
                <th key={product.id} className="text-center p-4 border-b min-w-[200px]">
                  <div className="relative">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="absolute -top-2 -right-2 h-6 w-6 p-0"
                      onClick={() => removeProduct(product.id)}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                    <img 
                      src={product.images[0]} 
                      alt={product.name}
                      className="w-16 h-16 object-cover rounded mx-auto mb-2"
                    />
                    <h4 className="font-medium text-sm">{product.name}</h4>
                    <Badge variant="outline" className="text-xs mt-1">
                      {product.brand}
                    </Badge>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="p-4 border-b font-medium">Preço</td>
              {selectedProducts.map(product => (
                <td key={product.id} className="p-4 border-b text-center">
                  <div className="text-lg font-bold text-primary">
                    R$ {product.price.toLocaleString('pt-BR')}
                  </div>
                  {product.originalPrice > product.price && (
                    <div className="text-sm text-muted-foreground line-through">
                      R$ {product.originalPrice.toLocaleString('pt-BR')}
                    </div>
                  )}
                </td>
              ))}
            </tr>
            <tr>
              <td className="p-4 border-b font-medium">Processador</td>
              {selectedProducts.map(product => (
                <td key={product.id} className="p-4 border-b text-center text-sm">
                  {product.specifications?.processor || 'N/A'}
                </td>
              ))}
            </tr>
            <tr>
              <td className="p-4 border-b font-medium">RAM</td>
              {selectedProducts.map(product => (
                <td key={product.id} className="p-4 border-b text-center text-sm">
                  {product.specifications?.ram || 'N/A'}
                </td>
              ))}
            </tr>
            <tr>
              <td className="p-4 border-b font-medium">Armazenamento</td>
              {selectedProducts.map(product => (
                <td key={product.id} className="p-4 border-b text-center text-sm">
                  {product.specifications?.storage || 'N/A'}
                </td>
              ))}
            </tr>
            <tr>
              <td className="p-4 border-b font-medium">Bateria</td>
              {selectedProducts.map(product => (
                <td key={product.id} className="p-4 border-b text-center text-sm">
                  {product.specifications?.battery || 'N/A'}
                </td>
              ))}
            </tr>
            <tr>
              <td className="p-4 border-b font-medium">Câmera</td>
              {selectedProducts.map(product => (
                <td key={product.id} className="p-4 border-b text-center text-sm">
                  {product.specifications?.camera || 'N/A'}
                </td>
              ))}
            </tr>
            <tr>
              <td className="p-4 border-b font-medium">Tela</td>
              {selectedProducts.map(product => (
                <td key={product.id} className="p-4 border-b text-center text-sm">
                  {product.specifications?.display || 'N/A'}
                </td>
              ))}
            </tr>
            <tr>
              <td className="p-4 border-b font-medium">Resistência</td>
              {selectedProducts.map(product => (
                <td key={product.id} className="p-4 border-b text-center text-sm">
                  {product.specifications?.resistance || 'N/A'}
                </td>
              ))}
            </tr>
            <tr>
              <td className="p-4 border-b font-medium">Diferencial</td>
              {selectedProducts.map(product => (
                <td key={product.id} className="p-4 border-b text-center text-sm">
                  <Badge variant="secondary" className="text-xs">
                    {product.mainFeature}
                  </Badge>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default ComparisonTable

