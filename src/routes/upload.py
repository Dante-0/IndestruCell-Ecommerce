import os
import uuid
from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
from werkzeug.utils import secure_filename
from PIL import Image
from src.models.user import User

upload_bp = Blueprint('upload', __name__)

ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp'}
MAX_FILE_SIZE = 5 * 1024 * 1024  # 5MB

def allowed_file(filename):
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def resize_image(image_path, max_width=800, max_height=600):
    """Redimensiona a imagem mantendo a proporção"""
    try:
        with Image.open(image_path) as img:
            # Converte para RGB se necessário
            if img.mode in ('RGBA', 'LA', 'P'):
                img = img.convert('RGB')
            
            # Calcula o novo tamanho mantendo a proporção
            img.thumbnail((max_width, max_height), Image.Resampling.LANCZOS)
            
            # Salva a imagem redimensionada
            img.save(image_path, 'JPEG', quality=85, optimize=True)
            
        return True
    except Exception as e:
        print(f"Erro ao redimensionar imagem: {e}")
        return False

@upload_bp.route('/image', methods=['POST'])
@jwt_required()
def upload_image():
    """Upload de imagem para produtos"""
    try:
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        if not user or not user.is_admin:
            return jsonify({'error': 'Acesso negado'}), 403
        
        if 'file' not in request.files:
            return jsonify({'error': 'Nenhum arquivo enviado'}), 400
        
        file = request.files['file']
        
        if file.filename == '':
            return jsonify({'error': 'Nenhum arquivo selecionado'}), 400
        
        if not allowed_file(file.filename):
            return jsonify({'error': 'Tipo de arquivo não permitido'}), 400
        
        # Verifica o tamanho do arquivo
        file.seek(0, os.SEEK_END)
        file_size = file.tell()
        file.seek(0)
        
        if file_size > MAX_FILE_SIZE:
            return jsonify({'error': 'Arquivo muito grande (máximo 5MB)'}), 400
        
        # Gera nome único para o arquivo
        filename = secure_filename(file.filename)
        file_extension = filename.rsplit('.', 1)[1].lower()
        unique_filename = f"{uuid.uuid4().hex}.{file_extension}"
        
        # Cria diretório se não existir
        upload_folder = current_app.config['UPLOAD_FOLDER']
        os.makedirs(upload_folder, exist_ok=True)
        
        # Salva o arquivo
        file_path = os.path.join(upload_folder, unique_filename)
        file.save(file_path)
        
        # Redimensiona a imagem
        if not resize_image(file_path):
            os.remove(file_path)
            return jsonify({'error': 'Erro ao processar imagem'}), 500
        
        # Retorna a URL da imagem
        image_url = f"/static/uploads/{unique_filename}"
        
        return jsonify({
            'message': 'Imagem enviada com sucesso',
            'image_url': image_url,
            'filename': unique_filename
        }), 200
        
    except Exception as e:
        return jsonify({'error': 'Erro interno do servidor'}), 500

@upload_bp.route('/images/<filename>', methods=['DELETE'])
@jwt_required()
def delete_image(filename):
    """Remove uma imagem do servidor"""
    try:
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        if not user or not user.is_admin:
            return jsonify({'error': 'Acesso negado'}), 403
        
        # Valida o nome do arquivo
        secure_name = secure_filename(filename)
        if secure_name != filename:
            return jsonify({'error': 'Nome de arquivo inválido'}), 400
        
        # Caminho do arquivo
        file_path = os.path.join(current_app.config['UPLOAD_FOLDER'], filename)
        
        # Remove o arquivo se existir
        if os.path.exists(file_path):
            os.remove(file_path)
            return jsonify({'message': 'Imagem removida com sucesso'}), 200
        else:
            return jsonify({'error': 'Arquivo não encontrado'}), 404
            
    except Exception as e:
        return jsonify({'error': 'Erro interno do servidor'}), 500

