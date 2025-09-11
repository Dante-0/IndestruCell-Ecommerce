import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Loader2, Shield, Users, Package, ShoppingCart, Plus, Edit, Trash2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import apiService from '../services/api'

const Admin = () => {
  const [users, setUsers] = useState([])
  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [newProduct, setNewProduct] = useState({
    name: '',
    brand: '',
    category: '',
    price: '',
    original_price: '',
    description: '',
    short_description: '',
    main_feature: '',
    in_stock: true,
    featured: false
  })
  const [editingProduct, setEditingProduct] = useState(null)
  const [isProductDialogOpen, setIsProductDialogOpen] = useState(false)
  
  const { user, isAuthenticated, isAdmin } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!isAuthenticated || !isAdmin()) {
      navigate('/')
      return
    }

    loadData()
  }, [isAuthenticated, isAdmin, navigate])

  const loadData = async () => {
    setLoading(true)
    try {
      const [usersResponse, productsResponse, ordersResponse] = await Promise.all([
        apiService.getUsers(),
        apiService.getProducts(),
        apiService.getOrders()
      ])

      setUsers(usersResponse.users || [])
      setProducts(productsResponse.products || [])
      setOrders(ordersResponse.orders || [])
    } catch (error) {
      setError('Erro ao carregar dados: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleProductChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setNewProduct({
      ...newProduct,
      [e.target.name]: value
    })
  }

  const handleProductSubmit = async (e) => {
    e.preventDefault()
    setMessage('')
    setError('')

    try {
      const productData = {
        ...newProduct,
        price: parseFloat(newProduct.price),
        original_price: newProduct.original_price ? parseFloat(newProduct.original_price) : null
      }

      if (editingProduct) {
        await apiService.updateProduct(editingProduct.id, productData)
        setMessage('Produto atualizado com sucesso!')
      } else {
        await apiService.createProduct(productData)
        setMessage('Produto criado com sucesso!')
      }

      setNewProduct({
        name: '',
        brand: '',
        category: '',
        price: '',
        original_price: '',
        description: '',
        short_description: '',
        main_feature: '',
        in_stock: true,
        featured: false
      })
      setEditingProduct(null)
      setIsProductDialogOpen(false)
      await loadData()
    } catch (error) {
      setError(error.message || 'Erro ao salvar produto')
    }
  }

  const handleEditProduct = (product) => {
    setEditingProduct(product)
    setNewProduct({
      name: product.name,
      brand: product.brand,
      category: product.category,
      price: product.price.toString(),
      original_price: product.original_price ? product.original_price.toString() : '',
      description: product.description || '',
      short_description: product.short_description || '',
      main_feature: product.main_feature || '',
      in_stock: product.in_stock,
      featured: product.featured
    })
    setIsProductDialogOpen(true)
  }

  const handleDeleteProduct = async (productId) => {
    if (!confirm('Tem certeza que deseja excluir este produto?')) {
      return
    }

    try {
      await apiService.deleteProduct(productId)
      setMessage('Produto excluído com sucesso!')
      await loadData()
    } catch (error) {
      setError(error.message || 'Erro ao excluir produto')
    }
  }

  const handleOrderStatusChange = async (orderId, newStatus) => {
    try {
      await apiService.updateOrderStatus(orderId, newStatus)
      setMessage('Status do pedido atualizado!')
      await loadData()
    } catch (error) {
      setError(error.message || 'Erro ao atualizar status')
    }
  }

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value)
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('pt-BR')
  }

  if (!isAuthenticated || !isAdmin()) {
    return null
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center space-x-4 mb-8">
          <div className="flex items-center justify-center w-12 h-12 bg-primary rounded-lg">
            <Shield className="h-6 w-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-3xl font-bold">Painel Administrativo</h1>
            <p className="text-muted-foreground">Gerencie usuários, produtos e pedidos</p>
          </div>
        </div>

        {message && (
          <Alert className="mb-6">
            <AlertDescription>{message}</AlertDescription>
          </Alert>
        )}

        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Dashboard Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total de Usuários</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{users.length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total de Produtos</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{products.length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total de Pedidos</CardTitle>
              <ShoppingCart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{orders.length}</div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="products" className="space-y-6">
          <TabsList>
            <TabsTrigger value="products">Produtos</TabsTrigger>
            <TabsTrigger value="orders">Pedidos</TabsTrigger>
            <TabsTrigger value="users">Usuários</TabsTrigger>
          </TabsList>

          <TabsContent value="products">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>Gerenciar Produtos</CardTitle>
                    <CardDescription>
                      Adicione, edite ou remova produtos do catálogo
                    </CardDescription>
                  </div>
                  <Dialog open={isProductDialogOpen} onOpenChange={setIsProductDialogOpen}>
                    <DialogTrigger asChild>
                      <Button onClick={() => {
                        setEditingProduct(null)
                        setNewProduct({
                          name: '',
                          brand: '',
                          category: '',
                          price: '',
                          original_price: '',
                          description: '',
                          short_description: '',
                          main_feature: '',
                          in_stock: true,
                          featured: false
                        })
                      }}>
                        <Plus className="h-4 w-4 mr-2" />
                        Novo Produto
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl">
                      <DialogHeader>
                        <DialogTitle>
                          {editingProduct ? 'Editar Produto' : 'Novo Produto'}
                        </DialogTitle>
                        <DialogDescription>
                          Preencha os dados do produto
                        </DialogDescription>
                      </DialogHeader>
                      <form onSubmit={handleProductSubmit} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="name">Nome</Label>
                            <Input
                              id="name"
                              name="name"
                              required
                              value={newProduct.name}
                              onChange={handleProductChange}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="brand">Marca</Label>
                            <Input
                              id="brand"
                              name="brand"
                              required
                              value={newProduct.brand}
                              onChange={handleProductChange}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="category">Categoria</Label>
                            <Input
                              id="category"
                              name="category"
                              required
                              value={newProduct.category}
                              onChange={handleProductChange}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="price">Preço</Label>
                            <Input
                              id="price"
                              name="price"
                              type="number"
                              step="0.01"
                              required
                              value={newProduct.price}
                              onChange={handleProductChange}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="original_price">Preço Original</Label>
                            <Input
                              id="original_price"
                              name="original_price"
                              type="number"
                              step="0.01"
                              value={newProduct.original_price}
                              onChange={handleProductChange}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="main_feature">Característica Principal</Label>
                            <Input
                              id="main_feature"
                              name="main_feature"
                              value={newProduct.main_feature}
                              onChange={handleProductChange}
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="short_description">Descrição Curta</Label>
                          <Input
                            id="short_description"
                            name="short_description"
                            value={newProduct.short_description}
                            onChange={handleProductChange}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="description">Descrição</Label>
                          <Textarea
                            id="description"
                            name="description"
                            value={newProduct.description}
                            onChange={handleProductChange}
                          />
                        </div>
                        <div className="flex space-x-4">
                          <div className="flex items-center space-x-2">
                            <input
                              type="checkbox"
                              id="in_stock"
                              name="in_stock"
                              checked={newProduct.in_stock}
                              onChange={handleProductChange}
                            />
                            <Label htmlFor="in_stock">Em Estoque</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <input
                              type="checkbox"
                              id="featured"
                              name="featured"
                              checked={newProduct.featured}
                              onChange={handleProductChange}
                            />
                            <Label htmlFor="featured">Produto Destaque</Label>
                          </div>
                        </div>
                        <Button type="submit" className="w-full">
                          {editingProduct ? 'Atualizar Produto' : 'Criar Produto'}
                        </Button>
                      </form>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nome</TableHead>
                      <TableHead>Marca</TableHead>
                      <TableHead>Categoria</TableHead>
                      <TableHead>Preço</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {products.map((product) => (
                      <TableRow key={product.id}>
                        <TableCell className="font-medium">{product.name}</TableCell>
                        <TableCell>{product.brand}</TableCell>
                        <TableCell>{product.category}</TableCell>
                        <TableCell>{formatCurrency(product.price)}</TableCell>
                        <TableCell>
                          <Badge variant={product.in_stock ? "default" : "secondary"}>
                            {product.in_stock ? 'Em Estoque' : 'Fora de Estoque'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex space-x-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleEditProduct(product)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDeleteProduct(product.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="orders">
            <Card>
              <CardHeader>
                <CardTitle>Gerenciar Pedidos</CardTitle>
                <CardDescription>
                  Visualize e atualize o status dos pedidos
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>ID</TableHead>
                      <TableHead>Cliente</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Data</TableHead>
                      <TableHead>Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {orders.map((order) => (
                      <TableRow key={order.id}>
                        <TableCell>#{order.id}</TableCell>
                        <TableCell>{order.user?.full_name || 'N/A'}</TableCell>
                        <TableCell>{formatCurrency(order.total_amount)}</TableCell>
                        <TableCell>
                          <Badge>
                            {order.status}
                          </Badge>
                        </TableCell>
                        <TableCell>{formatDate(order.created_at)}</TableCell>
                        <TableCell>
                          <Select
                            value={order.status}
                            onValueChange={(value) => handleOrderStatusChange(order.id, value)}
                          >
                            <SelectTrigger className="w-32">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="pending">Pendente</SelectItem>
                              <SelectItem value="confirmed">Confirmado</SelectItem>
                              <SelectItem value="shipped">Enviado</SelectItem>
                              <SelectItem value="delivered">Entregue</SelectItem>
                              <SelectItem value="cancelled">Cancelado</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="users">
            <Card>
              <CardHeader>
                <CardTitle>Usuários Cadastrados</CardTitle>
                <CardDescription>
                  Visualize informações dos usuários
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nome</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Telefone</TableHead>
                      <TableHead>Data de Cadastro</TableHead>
                      <TableHead>Tipo</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell className="font-medium">{user.full_name}</TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell>{user.phone || 'N/A'}</TableCell>
                        <TableCell>{formatDate(user.created_at)}</TableCell>
                        <TableCell>
                          <Badge variant={user.is_admin ? "default" : "secondary"}>
                            {user.is_admin ? 'Admin' : 'Cliente'}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

export default Admin

