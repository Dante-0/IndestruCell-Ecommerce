from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from src.models.user import db, User, Address

addresses_bp = Blueprint('addresses', __name__)

@addresses_bp.route('/addresses', methods=['GET'])
@jwt_required()
def get_addresses():
    """Lista todos os endereços do usuário autenticado"""
    try:
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        if not user:
            return jsonify({'error': 'Usuário não encontrado'}), 404
        
        addresses = Address.query.filter_by(user_id=current_user_id).all()
        
        return jsonify({
            'addresses': [address.to_dict() for address in addresses]
        }), 200
        
    except Exception as e:
        return jsonify({'error': 'Erro interno do servidor'}), 500

@addresses_bp.route('/addresses', methods=['POST'])
@jwt_required()
def create_address():
    """Cria um novo endereço para o usuário autenticado"""
    try:
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        if not user:
            return jsonify({'error': 'Usuário não encontrado'}), 404
        
        data = request.get_json()
        
        # Validação dos campos obrigatórios
        required_fields = ['street', 'number', 'neighborhood', 'city', 'state', 'zip_code']
        for field in required_fields:
            if not data.get(field):
                return jsonify({'error': f'Campo {field} é obrigatório'}), 400
        
        # Validação do CEP (formato básico)
        zip_code = data['zip_code'].replace('-', '').replace('.', '')
        if len(zip_code) != 8 or not zip_code.isdigit():
            return jsonify({'error': 'CEP inválido'}), 400
        
        # Validação do estado (2 caracteres)
        state = data['state'].upper()
        if len(state) != 2:
            return jsonify({'error': 'Estado deve ter 2 caracteres'}), 400
        
        # Se este for o primeiro endereço ou marcado como padrão, define como padrão
        is_default = data.get('is_default', False)
        existing_addresses = Address.query.filter_by(user_id=current_user_id).count()
        
        if existing_addresses == 0:
            is_default = True
        elif is_default:
            # Remove o padrão dos outros endereços
            Address.query.filter_by(user_id=current_user_id, is_default=True).update({'is_default': False})
        
        # Cria novo endereço
        address = Address(
            user_id=current_user_id,
            street=data['street'].strip(),
            number=data['number'].strip(),
            complement=data.get('complement', '').strip(),
            neighborhood=data['neighborhood'].strip(),
            city=data['city'].strip(),
            state=state,
            zip_code=zip_code,
            is_default=is_default
        )
        
        db.session.add(address)
        db.session.commit()
        
        return jsonify({
            'message': 'Endereço criado com sucesso',
            'address': address.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Erro interno do servidor'}), 500

@addresses_bp.route('/addresses/<int:address_id>', methods=['PUT'])
@jwt_required()
def update_address(address_id):
    """Atualiza um endereço do usuário autenticado"""
    try:
        current_user_id = get_jwt_identity()
        
        address = Address.query.filter_by(id=address_id, user_id=current_user_id).first()
        
        if not address:
            return jsonify({'error': 'Endereço não encontrado'}), 404
        
        data = request.get_json()
        
        # Atualiza campos se fornecidos
        if 'street' in data:
            address.street = data['street'].strip()
        if 'number' in data:
            address.number = data['number'].strip()
        if 'complement' in data:
            address.complement = data['complement'].strip()
        if 'neighborhood' in data:
            address.neighborhood = data['neighborhood'].strip()
        if 'city' in data:
            address.city = data['city'].strip()
        if 'state' in data:
            state = data['state'].upper()
            if len(state) != 2:
                return jsonify({'error': 'Estado deve ter 2 caracteres'}), 400
            address.state = state
        if 'zip_code' in data:
            zip_code = data['zip_code'].replace('-', '').replace('.', '')
            if len(zip_code) != 8 or not zip_code.isdigit():
                return jsonify({'error': 'CEP inválido'}), 400
            address.zip_code = zip_code
        
        # Se marcado como padrão, remove o padrão dos outros
        if data.get('is_default'):
            Address.query.filter_by(user_id=current_user_id, is_default=True).update({'is_default': False})
            address.is_default = True
        
        db.session.commit()
        
        return jsonify({
            'message': 'Endereço atualizado com sucesso',
            'address': address.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Erro interno do servidor'}), 500

@addresses_bp.route('/addresses/<int:address_id>', methods=['DELETE'])
@jwt_required()
def delete_address(address_id):
    """Remove um endereço do usuário autenticado"""
    try:
        current_user_id = get_jwt_identity()
        
        address = Address.query.filter_by(id=address_id, user_id=current_user_id).first()
        
        if not address:
            return jsonify({'error': 'Endereço não encontrado'}), 404
        
        # Se for o endereço padrão, define outro como padrão
        if address.is_default:
            other_address = Address.query.filter_by(user_id=current_user_id).filter(Address.id != address_id).first()
            if other_address:
                other_address.is_default = True
        
        db.session.delete(address)
        db.session.commit()
        
        return jsonify({'message': 'Endereço removido com sucesso'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Erro interno do servidor'}), 500

@addresses_bp.route('/addresses/<int:address_id>/set-default', methods=['PUT'])
@jwt_required()
def set_default_address(address_id):
    """Define um endereço como padrão"""
    try:
        current_user_id = get_jwt_identity()
        
        address = Address.query.filter_by(id=address_id, user_id=current_user_id).first()
        
        if not address:
            return jsonify({'error': 'Endereço não encontrado'}), 404
        
        # Remove o padrão dos outros endereços
        Address.query.filter_by(user_id=current_user_id, is_default=True).update({'is_default': False})
        
        # Define este como padrão
        address.is_default = True
        
        db.session.commit()
        
        return jsonify({
            'message': 'Endereço definido como padrão',
            'address': address.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Erro interno do servidor'}), 500

