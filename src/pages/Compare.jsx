import ComparisonTable from '../components/ComparisonTable'
import Breadcrumbs from '../components/Breadcrumbs'

const Compare = () => {
  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4">
        <Breadcrumbs />
        
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">Compare Produtos</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Compare as especificações dos smartphones robustos lado a lado para encontrar o modelo perfeito para suas necessidades
          </p>
        </div>

        <ComparisonTable />
      </div>
    </div>
  )
}

export default Compare

