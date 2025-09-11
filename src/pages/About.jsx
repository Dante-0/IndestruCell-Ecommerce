import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Shield, Target, Users, Award, CheckCircle, Globe } from 'lucide-react'

const About = () => {
  const values = [
    {
      icon: Shield,
      title: 'Qualidade Garantida',
      description: 'Selecionamos apenas os melhores smartphones robustos do mercado, testados em condições extremas.'
    },
    {
      icon: Target,
      title: 'Foco no Cliente',
      description: 'Entendemos as necessidades específicas de cada profissional e aventureiro.'
    },
    {
      icon: Users,
      title: 'Suporte Especializado',
      description: 'Nossa equipe conhece profundamente cada produto e oferece suporte técnico completo.'
    },
    {
      icon: Award,
      title: 'Melhor Custo-Benefício',
      description: 'Trabalhamos com margens justas para oferecer os melhores preços do mercado.'
    }
  ]

  const stats = [
    { number: '9', label: 'Marcas Especializadas', suffix: '+' },
    { number: '500', label: 'Clientes Satisfeitos', suffix: '+' },
    { number: '99', label: 'Taxa de Satisfação', suffix: '%' },
    { number: '24', label: 'Suporte Técnico', suffix: 'h' }
  ]

  const timeline = [
    {
      year: '2024',
      title: 'Fundação da IndestruCell',
      description: 'Nascemos da necessidade de oferecer smartphones verdadeiramente robustos no mercado brasileiro.'
    },
    {
      year: '2024',
      title: 'Parcerias Estratégicas',
      description: 'Estabelecemos parcerias diretas com os principais fabricantes de smartphones robustos do mundo.'
    },
    {
      year: '2025',
      title: 'Expansão Nacional',
      description: 'Ampliamos nossa operação para atender todo o território nacional com frete otimizado.'
    }
  ]

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4">
        {/* Hero Section */}
        <section className="text-center mb-16">
          <Badge variant="secondary" className="mb-4">
            🛡️ Sobre a IndestruCell
          </Badge>
          <h1 className="text-4xl md:text-5xl font-bold mb-6">
            Especialistas em Smartphones Indestrutíveis
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Somos uma empresa especializada em smartphones robustos, oferecendo uma curadoria 
            exclusiva dos melhores celulares indestrutíveis do mercado mundial.
          </p>
        </section>

        {/* Missão, Visão e Valores */}
        <section className="mb-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="text-center">
              <CardHeader>
                <Target className="h-8 w-8 text-primary mx-auto mb-2" />
                <CardTitle>Nossa Missão</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Democratizar o acesso a smartphones robustos de alta qualidade, 
                  oferecendo tecnologia de ponta para profissionais e aventureiros brasileiros.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardHeader>
                <Globe className="h-8 w-8 text-primary mx-auto mb-2" />
                <CardTitle>Nossa Visão</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Ser a referência nacional em smartphones indestrutíveis, 
                  conectando pessoas às melhores tecnologias robustas do mundo.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardHeader>
                <Shield className="h-8 w-8 text-primary mx-auto mb-2" />
                <CardTitle>Nossos Valores</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Qualidade, transparência, inovação e compromisso com a satisfação 
                  total de nossos clientes em cada transação.
                </CardDescription>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Por que Escolher a IndestruCell */}
        <section className="mb-16">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Por que Escolher a IndestruCell?</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Somos mais que uma loja, somos especialistas apaixonados por tecnologia robusta
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {values.map((value, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                      <value.icon className="h-5 w-5 text-primary" />
                    </div>
                    <CardTitle className="text-lg">{value.title}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <CardDescription>{value.description}</CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Estatísticas */}
        <section className="mb-16 bg-muted/30 rounded-lg p-8">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold mb-4">Nossos Números</h2>
            <p className="text-muted-foreground">
              Resultados que comprovam nossa dedicação e qualidade
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-primary mb-2">
                  {stat.number}{stat.suffix}
                </div>
                <div className="text-sm text-muted-foreground">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Nossa História */}
        <section className="mb-16">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Nossa História</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Uma jornada dedicada a trazer o melhor da tecnologia robusta para o Brasil
            </p>
          </div>
          <div className="space-y-8">
            {timeline.map((item, index) => (
              <div key={index} className="flex items-start space-x-4">
                <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-bold flex-shrink-0">
                  {item.year}
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold mb-2">{item.title}</h3>
                  <p className="text-muted-foreground">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Compromissos */}
        <section className="mb-16">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Nossos Compromissos</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Garantias que fazem a diferença na sua experiência de compra
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              'Produtos 100% originais e certificados',
              'Garantia de 1 ano em todos os produtos',
              'Suporte técnico especializado',
              'Frete grátis para compras acima de R$ 3.000',
              'Entrega para todo o Brasil',
              'Atendimento personalizado'
            ].map((commitment, index) => (
              <div key={index} className="flex items-center space-x-3">
                <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
                <span className="text-sm">{commitment}</span>
              </div>
            ))}
          </div>
        </section>

        {/* CTA Final */}
        <section className="text-center bg-primary text-primary-foreground rounded-lg p-8">
          <h2 className="text-2xl font-bold mb-4">
            Pronto para Descobrir o Indestrutível?
          </h2>
          <p className="text-lg mb-6 opacity-90">
            Explore nossa seleção exclusiva e encontre o smartphone robusto perfeito para você
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="/produtos" className="bg-background text-foreground px-6 py-3 rounded-md font-medium hover:bg-background/90 transition-colors">
              Ver Produtos
            </a>
            <a href="/contato" className="border border-primary-foreground/20 px-6 py-3 rounded-md font-medium hover:bg-primary-foreground/10 transition-colors">
              Falar Conosco
            </a>
          </div>
        </section>
      </div>
    </div>
  )
}

export default About

