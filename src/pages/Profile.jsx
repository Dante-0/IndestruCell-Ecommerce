import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Loader2, User, MapPin, Shield } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import apiService from '../services/api'

const Profile = () => {
  const [profileData, setProfileData] = useState({
    email: '',
    full_name: '',
    phone: ''
  })
  const [addresses, setAddresses] = useState([])
  const [newAddress, setNewAddress] = useState({
    street: '',
    number: '',
    complement: '',
    neighborhood: '',
    city: '',
    state: '',
    zip_code: ''
  })
  const [loading, setLoading] = useState(false)
  const [addressLoading, setAddressLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  
  const { user, isAuthenticated, updateProfile } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }

    if (user) {
      setProfileData({
        email: user.email || '',
        full_name: user.full_name || '',
        phone: user.phone || ''
      })
    }

    loadAddresses()
  }, [user, isAuthenticated, navigate])

  const loadAddresses = async () => {
    try {
      const response = await apiService.getAddresses()
      setAddresses(response.addresses || [])
    } catch (error) {
      console.error('Erro ao carregar endereços:', error)
    }
  }

  const handleProfileChange = (e) => {
    setProfileData({
      ...profileData,
      [e.target.name]: e.target.value
    })
    setMessage('')
    setError('')
  }

  const handleAddressChange = (e) => {
    let value = e.target.value

    // Formatação automática do CEP
    if (e.target.name === 'zip_code') {
      value = value.replace(/\D/g, '')
      value = value.replace(/(\d{5})(\d)/, '$1-$2')
    }

    setNewAddress({
      ...newAddress,
      [e.target.name]: value
    })
  }

  const handleProfileSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')
    setError('')

    try {
      await updateProfile(profileData)
      setMessage('Perfil atualizado com sucesso!')
    } catch (error) {
      setError(error.message || 'Erro ao atualizar perfil')
    } finally {
      setLoading(false)
    }
  }

  const handleAddressSubmit = async (e) => {
    e.preventDefault()
    setAddressLoading(true)
    setMessage('')
    setError('')

    try {
      await apiService.createAddress({
        ...newAddress,
        zip_code: newAddress.zip_code.replace(/\D/g, '') // Remove formatação
      })
      setMessage('Endereço adicionado com sucesso!')
      setNewAddress({
        street: '',
        number: '',
        complement: '',
        neighborhood: '',
        city: '',
        state: '',
        zip_code: ''
      })
      await loadAddresses()
    } catch (error) {
      setError(error.message || 'Erro ao adicionar endereço')
    } finally {
      setAddressLoading(false)
    }
  }

  const handleDeleteAddress = async (addressId) => {
    try {
      await apiService.deleteAddress(addressId)
      setMessage('Endereço removido com sucesso!')
      await loadAddresses()
    } catch (error) {
      setError(error.message || 'Erro ao remover endereço')
    }
  }

  if (!isAuthenticated) {
    return null
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center space-x-4 mb-8">
          <div className="flex items-center justify-center w-12 h-12 bg-primary rounded-lg">
            <User className="h-6 w-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-3xl font-bold">Meu Perfil</h1>
            <p className="text-muted-foreground">Gerencie suas informações pessoais e endereços</p>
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

        <Tabs defaultValue="profile" className="space-y-6">
          <TabsList>
            <TabsTrigger value="profile">Dados Pessoais</TabsTrigger>
            <TabsTrigger value="addresses">Endereços</TabsTrigger>
          </TabsList>

          <TabsContent value="profile">
            <Card>
              <CardHeader>
                <CardTitle>Informações Pessoais</CardTitle>
                <CardDescription>
                  Atualize suas informações pessoais
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleProfileSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="full_name">Nome Completo</Label>
                      <Input
                        id="full_name"
                        name="full_name"
                        type="text"
                        required
                        value={profileData.full_name}
                        onChange={handleProfileChange}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        required
                        value={profileData.email}
                        onChange={handleProfileChange}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="phone">Telefone</Label>
                      <Input
                        id="phone"
                        name="phone"
                        type="text"
                        value={profileData.phone}
                        onChange={handleProfileChange}
                        placeholder="(11) 99999-9999"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>CPF</Label>
                      <Input
                        value={user?.cpf || ''}
                        disabled
                        className="bg-muted"
                      />
                      <p className="text-xs text-muted-foreground">
                        O CPF não pode ser alterado
                      </p>
                    </div>
                  </div>

                  <Button type="submit" disabled={loading}>
                    {loading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Salvando...
                      </>
                    ) : (
                      'Salvar Alterações'
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="addresses">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Adicionar Novo Endereço</CardTitle>
                  <CardDescription>
                    Adicione um novo endereço de entrega
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleAddressSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="street">Rua</Label>
                        <Input
                          id="street"
                          name="street"
                          type="text"
                          required
                          value={newAddress.street}
                          onChange={handleAddressChange}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="number">Número</Label>
                        <Input
                          id="number"
                          name="number"
                          type="text"
                          required
                          value={newAddress.number}
                          onChange={handleAddressChange}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="complement">Complemento</Label>
                        <Input
                          id="complement"
                          name="complement"
                          type="text"
                          value={newAddress.complement}
                          onChange={handleAddressChange}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="neighborhood">Bairro</Label>
                        <Input
                          id="neighborhood"
                          name="neighborhood"
                          type="text"
                          required
                          value={newAddress.neighborhood}
                          onChange={handleAddressChange}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="city">Cidade</Label>
                        <Input
                          id="city"
                          name="city"
                          type="text"
                          required
                          value={newAddress.city}
                          onChange={handleAddressChange}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="state">Estado</Label>
                        <Input
                          id="state"
                          name="state"
                          type="text"
                          required
                          value={newAddress.state}
                          onChange={handleAddressChange}
                          maxLength={2}
                          placeholder="SP"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="zip_code">CEP</Label>
                        <Input
                          id="zip_code"
                          name="zip_code"
                          type="text"
                          required
                          value={newAddress.zip_code}
                          onChange={handleAddressChange}
                          placeholder="00000-000"
                          maxLength={9}
                        />
                      </div>
                    </div>

                    <Button type="submit" disabled={addressLoading}>
                      {addressLoading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Adicionando...
                        </>
                      ) : (
                        'Adicionar Endereço'
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Meus Endereços</CardTitle>
                  <CardDescription>
                    Gerencie seus endereços de entrega
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {addresses.length === 0 ? (
                    <div className="text-center py-8">
                      <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">
                        Nenhum endereço cadastrado
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {addresses.map((address) => (
                        <div
                          key={address.id}
                          className="border rounded-lg p-4 flex justify-between items-start"
                        >
                          <div>
                            <p className="font-medium">
                              {address.street}, {address.number}
                            </p>
                            {address.complement && (
                              <p className="text-sm text-muted-foreground">
                                {address.complement}
                              </p>
                            )}
                            <p className="text-sm text-muted-foreground">
                              {address.neighborhood}, {address.city} - {address.state}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              CEP: {address.zip_code}
                            </p>
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeleteAddress(address.id)}
                          >
                            Remover
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

export default Profile

