import os
import sys
from dotenv import load_dotenv

# Carrega variáveis de ambiente
load_dotenv()

# DON'T CHANGE THIS !!!
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from flask import Flask, send_from_directory
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from src.models.user import db
from src.models.product import Product
from src.models.order import Order, OrderItem

# Importa todas as rotas
from src.routes.auth import auth_bp
from src.routes.products import products_bp
from src.routes.addresses import addresses_bp
from src.routes.admin import admin_bp


app = Flask(__name__, static_folder=os.path.join(os.path.dirname(__file__), 'static'))

# Configurações
app.config["SECRET_KEY"] = os.getenv("SECRET_KEY", "indestrucell_super_secret_key_2024_production")
app.config["JWT_SECRET_KEY"] = os.getenv("JWT_SECRET_KEY", "jwt_secret_key_indestrucell_2024_secure")

# Configuração do banco de dados
database_path = os.path.join(os.path.dirname(__file__), "database", "app.db")
app.config["SQLALCHEMY_DATABASE_URI"] = f"sqlite:///{database_path}"
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

# Configuração de upload
app.config["UPLOAD_FOLDER"] = os.path.join(os.path.dirname(__file__), "static", "uploads")
app.config["MAX_CONTENT_LENGTH"] = int(os.getenv("MAX_CONTENT_LENGTH", 16777216))  # 16MB

# Inicializa extensões
db.init_app(app)
jwt = JWTManager(app)

# Configura CORS para permitir requisições do frontend
CORS(app, origins=["*"])

# Registra blueprints
app.register_blueprint(auth_bp, url_prefix="/api/auth")
app.register_blueprint(products_bp, url_prefix="/api/products")
app.register_blueprint(addresses_bp, url_prefix="/api/addresses")
app.register_blueprint(admin_bp, url_prefix="/api/admin")
# Cria diretórios necessários
os.makedirs(os.path.dirname(database_path), exist_ok=True)
# os.makedirs(app.config["UPLOAD_FOLDER"], exist_ok=True) # Temporariamente desabilitado

# Inicializa banco de dados
with app.app_context():
    db.create_all()

    # Cria usuário admin padrão se não existir
    from src.models.user import User

    admin_user = User.query.filter_by(email="admin@indestrucell.com").first()
    if not admin_user:
        admin_user = User(
            email="admin@indestrucell.com",
            cpf="00000000000",
            full_name="Administrador IndestruCell",
            phone="(11) 99999-9999",
            is_admin=True,
        )
        admin_user.set_password("admin123")
        db.session.add(admin_user)
        db.session.commit()
        print("Usuário admin criado: admin@indestrucell.com / admin123")


@app.route("/api/health", methods=["GET"])
def health_check():
    """Endpoint de verificação de saúde da API"""
    return {"status": "ok", "message": "IndestruCell API is running"}, 200

@app.route("/")
def serve_root():
    return send_from_directory(app.static_folder, "index.html")

@app.route("/assets/<path:filename>")
def serve_assets(filename):
    return send_from_directory(os.path.join(app.static_folder, "assets"), filename)

@app.route("/favicon.ico")
def serve_favicon():
    return send_from_directory(app.static_folder, "favicon.ico")

@app.route("/<path:path>")
def serve_static(path):
    # Se for uma rota da API, deixa o Flask lidar
    if path.startswith("api/"):
        return app.send_static_file(path)
    
    # Tenta servir o arquivo estático primeiro
    try:
        return send_from_directory(app.static_folder, path)
    except:
        # Se não encontrar o arquivo, serve o index.html para o roteamento do React
        return send_from_directory(app.static_folder, "index.html")

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)



