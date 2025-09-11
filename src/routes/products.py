from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from src.models.product import db, Product
from src.models.user import User
import json

products_bp = Blueprint('products', __name__)

@products_bp.route('/products', methods=['GET'])
def get_products():
    """Lista todos os produtos com filtros opcionais"""
    try:
        # Parâmetros de filtro
        category = request.args.get('category')
        brand = request.args.get('brand')
        search = request.args.get('search')
        featured = request.args.get('featured')
        in_stock = request.args.get('in_stock')
        
        # Parâmetros de paginação
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        
        # Query base
        query = Product.query
        
        # Aplicar filtros
        if category and category != 'Todos':
            query = query.filter(Product.category == category)
        
        if brand and brand != 'Todos':
            query = query.filter(Product.brand == brand)
        
        if search:
            search_term = f"%{search}%"
            query = query.filter(
                db.or_(
                    Product.name.ilike(search_term),
                    Product.description.ilike(search_term),
                    Product.short_description.ilike(search_term)
                )
            )
        
        if featured:
            query = query.filter(Product.featured == (featured.lower() == 'true'))
        
        if in_stock:
            query = query.filter(Product.in_stock == (in_stock.lower() == 'true'))
        
        # Ordenação
        sort_by = request.args.get('sort_by', 'created_at')
        sort_order = request.args.get('sort_order', 'desc')
        
        if sort_by == 'price':
            if sort_order == 'asc':
                query = query.order_by(Product.price.asc())
            else:
                query = query.order_by(Product.price.desc())
        elif sort_by == 'name':
            if sort_order == 'asc':
                query = query.order_by(Product.name.asc())
            else:
                query = query.order_by(Product.name.desc())
        else:  # created_at
            if sort_order == 'asc':
                query = query.order_by(Product.created_at.asc())
            else:
                query = query.order_by(Product.created_at.desc())
        
        # Paginação
        products = query.paginate(
            page=page, 
            per_page=per_page, 
            error_out=False
        )
        
        return jsonify({
            'products': [product.to_dict() for product in products.items],
            'pagination': {
                'page': products.page,
                'pages': products.pages,
                'per_page': products.per_page,
                'total': products.total,
                'has_next': products.has_next,
                'has_prev': products.has_prev
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': 'Erro interno do servidor'}), 500

@products_bp.route('/products/<int:product_id>', methods=['GET'])
def get_product(product_id):
    """Retorna um produto específico"""
    try:
        product = Product.query.get(product_id)
        
        if not product:
            return jsonify({'error': 'Produto não encontrado'}), 404
        
        return jsonify({'product': product.to_dict()}), 200
        
    except Exception as e:
        return jsonify({'error': 'Erro interno do servidor'}), 500

@products_bp.route('/products', methods=['POST'])
@jwt_required()
def create_product():
    """Cria um novo produto (apenas admin)"""
    try:
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        if not user or not user.is_admin:
            return jsonify({'error': 'Acesso negado'}), 403
        
        data = request.get_json()
        
        # Validação dos campos obrigatórios
        required_fields = ['name', 'brand', 'category', 'price']
        for field in required_fields:
            if not data.get(field):
                return jsonify({'error': f'Campo {field} é obrigatório'}), 400
        
        # Cria novo produto
        product = Product(
            name=data['name'],
            brand=data['brand'],
            category=data['category'],
            price=data['price'],
            original_price=data.get('original_price'),
            description=data.get('description'),
            short_description=data.get('short_description'),
            main_feature=data.get('main_feature'),
            in_stock=data.get('in_stock', True),
            featured=data.get('featured', False)
        )
        
        # Define especificações, features e imagens se fornecidas
        if data.get('specifications'):
            product.set_specifications(data['specifications'])
        
        if data.get('features'):
            product.set_features(data['features'])
        
        if data.get('images'):
            product.set_images(data['images'])
        
        db.session.add(product)
        db.session.commit()
        
        return jsonify({
            'message': 'Produto criado com sucesso',
            'product': product.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Erro interno do servidor'}), 500

@products_bp.route('/products/<int:product_id>', methods=['PUT'])
@jwt_required()
def update_product(product_id):
    """Atualiza um produto (apenas admin)"""
    try:
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        if not user or not user.is_admin:
            return jsonify({'error': 'Acesso negado'}), 403
        
        product = Product.query.get(product_id)
        
        if not product:
            return jsonify({'error': 'Produto não encontrado'}), 404
        
        data = request.get_json()
        
        # Atualiza campos se fornecidos
        if 'name' in data:
            product.name = data['name']
        if 'brand' in data:
            product.brand = data['brand']
        if 'category' in data:
            product.category = data['category']
        if 'price' in data:
            product.price = data['price']
        if 'original_price' in data:
            product.original_price = data['original_price']
        if 'description' in data:
            product.description = data['description']
        if 'short_description' in data:
            product.short_description = data['short_description']
        if 'main_feature' in data:
            product.main_feature = data['main_feature']
        if 'in_stock' in data:
            product.in_stock = data['in_stock']
        if 'featured' in data:
            product.featured = data['featured']
        
        if 'specifications' in data:
            product.set_specifications(data['specifications'])
        
        if 'features' in data:
            product.set_features(data['features'])
        
        if 'images' in data:
            product.set_images(data['images'])
        
        db.session.commit()
        
        return jsonify({
            'message': 'Produto atualizado com sucesso',
            'product': product.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Erro interno do servidor'}), 500

@products_bp.route('/products/<int:product_id>', methods=['DELETE'])
@jwt_required()
def delete_product(product_id):
    """Remove um produto (apenas admin)"""
    try:
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        if not user or not user.is_admin:
            return jsonify({'error': 'Acesso negado'}), 403
        
        product = Product.query.get(product_id)
        
        if not product:
            return jsonify({'error': 'Produto não encontrado'}), 404
        
        db.session.delete(product)
        db.session.commit()
        
        return jsonify({'message': 'Produto removido com sucesso'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Erro interno do servidor'}), 500

@products_bp.route('/products/categories', methods=['GET'])
def get_categories():
    """Retorna todas as categorias disponíveis"""
    try:
        categories = db.session.query(Product.category).distinct().all()
        category_list = [cat[0] for cat in categories if cat[0]]
        
        return jsonify({'categories': category_list}), 200
        
    except Exception as e:
        return jsonify({'error': 'Erro interno do servidor'}), 500

@products_bp.route('/products/brands', methods=['GET'])
def get_brands():
    """Retorna todas as marcas disponíveis"""
    try:
        brands = db.session.query(Product.brand).distinct().all()
        brand_list = [brand[0] for brand in brands if brand[0]]
        
        return jsonify({'brands': brand_list}), 200
        
    except Exception as e:
        return jsonify({'error': 'Erro interno do servidor'}), 500

