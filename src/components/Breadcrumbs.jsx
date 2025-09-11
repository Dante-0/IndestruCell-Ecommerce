import { Link, useLocation } from 'react-router-dom'
import { ChevronRight, Home } from 'lucide-react'

const Breadcrumbs = ({ productName }) => {
  const location = useLocation()
  const pathnames = location.pathname.split('/').filter((x) => x)

  const getBreadcrumbName = (pathname, index) => {
    switch (pathname) {
      case 'produtos':
        return 'Produtos'
      case 'sobre':
        return 'Sobre Nós'
      case 'contato':
        return 'Contato'
      case 'carrinho':
        return 'Carrinho'
      case 'produto':
        return productName || 'Produto'
      default:
        return pathname.charAt(0).toUpperCase() + pathname.slice(1)
    }
  }

  return (
    <nav className="flex items-center space-x-2 text-sm text-muted-foreground mb-6">
      <Link to="/" className="flex items-center hover:text-primary transition-colors">
        <Home className="h-4 w-4" />
        <span className="ml-1">Início</span>
      </Link>
      
      {pathnames.map((pathname, index) => {
        const routeTo = `/${pathnames.slice(0, index + 1).join('/')}`
        const isLast = index === pathnames.length - 1
        
        return (
          <div key={pathname} className="flex items-center">
            <ChevronRight className="h-4 w-4 mx-2" />
            {isLast ? (
              <span className="text-foreground font-medium">
                {getBreadcrumbName(pathname, index)}
              </span>
            ) : (
              <Link 
                to={routeTo} 
                className="hover:text-primary transition-colors"
              >
                {getBreadcrumbName(pathname, index)}
              </Link>
            )}
          </div>
        )
      })}
    </nav>
  )
}

export default Breadcrumbs

