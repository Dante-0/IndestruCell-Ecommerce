from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from src.models.user import db, User, Address
from src.models.product import Product
from src.models.order import Order, OrderItem
from sqlalchemy import func
from datetime import datetime, timedelta

admin_bp = Blueprint('admin', __name__)

def admin_required():
    """Decorator para verificar se o usuário é admin"""
    current_user_id = get_jwt_identity()
    user = User.query.get(current_user_id)
    return user and user.is_admin

@admin_bp.route('/dashboard', methods=['GET'])
@jwt_required()
def get_dashboard():
    """Retorna dados do dashboard administrativo"""
    try:
        if not admin_required():
            return jsonify({'error': 'Acesso negado'}), 403
        
        # Estatísticas gerais
        total_users = User.query.count()
        total_products = Product.query.count()
        total_orders = Order.query.count()
        
        # Usuários registrados nos últimos 30 dias
        thirty_days_ago = datetime.utcnow() - timedelta(days=30)
        new_users = User.query.filter(User.created_at >= thirty_days_ago).count()
        
        # Produtos em estoque
        products_in_stock = Product.query.filter_by(in_stock=True).count()
        products_out_of_stock = Product.query.filter_by(in_stock=False).count()
        
        # Pedidos por status
        orders_by_status = db.session.query(
            Order.status,
            func.count(Order.id).label('count')
        ).group_by(Order.status).all()
        
        # Produtos mais populares (baseado em pedidos)
        popular_products = db.session.query(
            Product.name,
            func.sum(OrderItem.quantity).label('total_sold')
        ).join(OrderItem).group_by(Product.id).order_by(
            func.sum(OrderItem.quantity).desc()
        ).limit(5).all()
        
        # Receita total
        total_revenue = db.session.query(
            func.sum(Order.total_amount)
        ).scalar() or 0
        
        # Receita dos últimos 30 dias
        recent_revenue = db.session.query(
            func.sum(Order.total_amount)
        ).filter(Order.created_at >= thirty_days_ago).scalar() or 0
        
        return jsonify({
            'statistics': {
                'total_users': total_users,
                'total_products': total_products,
                'total_orders': total_orders,
                'new_users_30_days': new_users,
                'products_in_stock': products_in_stock,
                'products_out_of_stock': products_out_of_stock,
                'total_revenue': float(total_revenue),
                'recent_revenue_30_days': float(recent_revenue)
            },
            'orders_by_status': [
                {'status': status, 'count': count} 
                for status, count in orders_by_status
            ],
            'popular_products': [
                {'name': name, 'total_sold': int(total_sold)} 
                for name, total_sold in popular_products
            ]
        }), 200
        
    except Exception as e:
        return jsonify({'error': 'Erro interno do servidor'}), 500

@admin_bp.route('/users', methods=['GET'])
@jwt_required()
def get_users():
    """Lista todos os usuários (apenas admin)"""
    try:
        if not admin_required():
            return jsonify({'error': 'Acesso negado'}), 403
        
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        search = request.args.get('search')
        
        query = User.query
        
        if search:
            search_term = f"%{search}%"
            query = query.filter(
                db.or_(
                    User.full_name.ilike(search_term),
                    User.email.ilike(search_term),
                    User.cpf.ilike(search_term)
                )
            )
        
        users = query.order_by(User.created_at.desc()).paginate(
            page=page, 
            per_page=per_page, 
            error_out=False
        )
        
        return jsonify({
            'users': [user.to_dict(include_sensitive=True) for user in users.items],
            'pagination': {
                'page': users.page,
                'pages': users.pages,
                'per_page': users.per_page,
                'total': users.total,
                'has_next': users.has_next,
                'has_prev': users.has_prev
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': 'Erro interno do servidor'}), 500

@admin_bp.route('/users/<int:user_id>', methods=['GET'])
@jwt_required()
def get_user_details(user_id):
    """Retorna detalhes completos de um usuário (apenas admin)"""
    try:
        if not admin_required():
            return jsonify({'error': 'Acesso negado'}), 403
        
        user = User.query.get(user_id)
        
        if not user:
            return jsonify({'error': 'Usuário não encontrado'}), 404
        
        # Busca endereços do usuário
        addresses = Address.query.filter_by(user_id=user_id).all()
        
        # Busca pedidos do usuário
        orders = Order.query.filter_by(user_id=user_id).order_by(Order.created_at.desc()).all()
        
        return jsonify({
            'user': user.to_dict(include_sensitive=True),
            'addresses': [address.to_dict() for address in addresses],
            'orders': [order.to_dict() for order in orders]
        }), 200
        
    except Exception as e:
        return jsonify({'error': 'Erro interno do servidor'}), 500

@admin_bp.route('/orders', methods=['GET'])
@jwt_required()
def get_orders():
    """Lista todos os pedidos (apenas admin)"""
    try:
        if not admin_required():
            return jsonify({'error': 'Acesso negado'}), 403
        
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        status = request.args.get('status')
        
        query = Order.query
        
        if status:
            query = query.filter(Order.status == status)
        
        orders = query.order_by(Order.created_at.desc()).paginate(
            page=page, 
            per_page=per_page, 
            error_out=False
        )
        
        return jsonify({
            'orders': [order.to_dict() for order in orders.items],
            'pagination': {
                'page': orders.page,
                'pages': orders.pages,
                'per_page': orders.per_page,
                'total': orders.total,
                'has_next': orders.has_next,
                'has_prev': orders.has_prev
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': 'Erro interno do servidor'}), 500

@admin_bp.route('/orders/<int:order_id>/status', methods=['PUT'])
@jwt_required()
def update_order_status(order_id):
    """Atualiza o status de um pedido (apenas admin)"""
    try:
        if not admin_required():
            return jsonify({'error': 'Acesso negado'}), 403
        
        order = Order.query.get(order_id)
        
        if not order:
            return jsonify({'error': 'Pedido não encontrado'}), 404
        
        data = request.get_json()
        new_status = data.get('status')
        
        valid_statuses = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled']
        if new_status not in valid_statuses:
            return jsonify({'error': 'Status inválido'}), 400
        
        order.status = new_status
        db.session.commit()
        
        return jsonify({
            'message': 'Status do pedido atualizado com sucesso',
            'order': order.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Erro interno do servidor'}), 500

@admin_bp.route('/analytics', methods=['GET'])
@jwt_required()
def get_analytics():
    """Retorna dados analíticos detalhados (apenas admin)"""
    try:
        if not admin_required():
            return jsonify({'error': 'Acesso negado'}), 403
        
        # Vendas por mês (últimos 12 meses)
        twelve_months_ago = datetime.utcnow() - timedelta(days=365)
        
        monthly_sales = db.session.query(
            func.strftime('%Y-%m', Order.created_at).label('month'),
            func.sum(Order.total_amount).label('revenue'),
            func.count(Order.id).label('orders')
        ).filter(
            Order.created_at >= twelve_months_ago
        ).group_by(
            func.strftime('%Y-%m', Order.created_at)
        ).order_by('month').all()
        
        # Produtos mais vendidos
        top_products = db.session.query(
            Product.name,
            Product.brand,
            func.sum(OrderItem.quantity).label('total_sold'),
            func.sum(OrderItem.quantity * OrderItem.unit_price).label('revenue')
        ).join(OrderItem).group_by(Product.id).order_by(
            func.sum(OrderItem.quantity).desc()
        ).limit(10).all()
        
        # Usuários por mês (últimos 12 meses)
        monthly_users = db.session.query(
            func.strftime('%Y-%m', User.created_at).label('month'),
            func.count(User.id).label('new_users')
        ).filter(
            User.created_at >= twelve_months_ago
        ).group_by(
            func.strftime('%Y-%m', User.created_at)
        ).order_by('month').all()
        
        return jsonify({
            'monthly_sales': [
                {
                    'month': month,
                    'revenue': float(revenue or 0),
                    'orders': orders
                }
                for month, revenue, orders in monthly_sales
            ],
            'top_products': [
                {
                    'name': name,
                    'brand': brand,
                    'total_sold': int(total_sold),
                    'revenue': float(revenue)
                }
                for name, brand, total_sold, revenue in top_products
            ],
            'monthly_users': [
                {
                    'month': month,
                    'new_users': new_users
                }
                for month, new_users in monthly_users
            ]
        }), 200
        
    except Exception as e:
        return jsonify({'error': 'Erro interno do servidor'}), 500

