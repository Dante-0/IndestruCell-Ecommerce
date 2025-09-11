import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Shield, Zap, Camera, Satellite, ArrowRight, Star } from 'lucide-react'
import { products } from '../data/products'

const Home = () => {
  const featuredProducts = products.filter(product => product.featured)

  const features = [
    {
      icon: Shield,
      title: 'Resistência Extrema',
      description: 'Certificações IP68/IP69K e MIL-STD-810H garantem proteção total contra água, poeira e quedas.'
    },
    {
      icon: Zap,
      title: 'Bateria Gigante',
      description: 'Baterias de até 22.000 mAh para dias de uso sem recarga, ideais para trabalho em campo.'
    },
    {
      icon: Camera,
      title: 'Tecnologia Avançada',
      description: 'Câmeras térmicas, visão noturna e recursos únicos que nenhum smartphone comum possui.'
    },
    {
      icon: Satellite,
      title: 'Conectividade Total',
      description: 'Comunicação via satélite, walkie-talkie e 5G para estar conectado em qualquer lugar.'
    }
  ]

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary/10 via-background to-secondary/10 py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <Badge variant="secondary" className="mb-4">
              🛡️ Smartphones com as melhores notas nos testes de resistência
            </Badge>
            <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
              Celulares que Resistem ao Impossível
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Descubra nossa curadoria exclusiva de smartphones robustos com tecnologias únicas: 
              câmeras térmicas, visão noturna, comunicação via satélite e muito mais.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/produtos">
                <Button size="lg" className="w-full sm:w-auto">
                  Ver Produtos
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link to="/sobre">
                <Button variant="outline" size="lg" className="w-full sm:w-auto">
                  Saiba Mais
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Por que Escolher um Indestrutível?
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Smartphones robustos oferecem recursos únicos que vão muito além da resistência
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="text-center border-0 shadow-lg hover:shadow-xl transition-shadow">
                <CardHeader>
                  <div className="mx-auto w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                    <feature.icon className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-sm">
                    {feature.description}
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Produtos em Destaque
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Conheça os smartphones mais inovadores da nossa seleção
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredProducts.map((product) => (
              <Card key={product.id} className="group hover:shadow-xl transition-all duration-300 overflow-hidden">
                <div className="relative overflow-hidden">
                  <img 
                    src={product.images[0]} 
                    alt={product.name}
                    className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <Badge className="absolute top-4 left-4 bg-primary">
                    {product.category}
                  </Badge>
                  {product.originalPrice > product.price && (
                    <Badge variant="destructive" className="absolute top-4 right-4">
                      -{Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}%
                    </Badge>
                  )}
                </div>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg group-hover:text-primary transition-colors">
                      {product.name}
                    </CardTitle>
                    <div className="flex items-center">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      <span className="text-sm text-muted-foreground ml-1">4.8</span>
                    </div>
                  </div>
                  <CardDescription className="text-sm">
                    {product.shortDescription}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex flex-col">
                      <span className="text-2xl font-bold text-primary">
                        R$ {product.price.toLocaleString('pt-BR')}
                      </span>
                      {product.originalPrice > product.price && (
                        <span className="text-sm text-muted-foreground line-through">
                          R$ {product.originalPrice.toLocaleString('pt-BR')}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="mb-4">
                    <p className="text-sm font-medium text-primary mb-2">
                      🎯 {product.mainFeature}
                    </p>
                  </div>
                  <Link to={`/produto/${product.id}`}>
                    <Button className="w-full">
                      Ver Detalhes
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="text-center mt-12">
            <Link to="/produtos">
              <Button variant="outline" size="lg">
                Ver Todos os Produtos
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Pronto para o Indestrutível?
          </h2>
          <p className="text-lg mb-8 max-w-2xl mx-auto opacity-90">
            Explore nossa seleção completa e encontre o smartphone robusto perfeito para suas necessidades
          </p>
          <Link to="/produtos">
            <Button variant="secondary" size="lg">
              Explorar Catálogo
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  )
}

export default Home

