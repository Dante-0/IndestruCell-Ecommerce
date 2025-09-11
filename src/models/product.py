from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
import json

db = SQLAlchemy()

class Product(db.Model):
    __tablename__ = 'products'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(255), nullable=False)
    brand = db.Column(db.String(100), nullable=False)
    category = db.Column(db.String(100), nullable=False)
    price = db.Column(db.Numeric(10, 2), nullable=False)
    original_price = db.Column(db.Numeric(10, 2))
    description = db.Column(db.Text)
    short_description = db.Column(db.String(500))
    main_feature = db.Column(db.String(255))
    specifications = db.Column(db.Text)  # JSON string
    features = db.Column(db.Text)  # JSON string
    images = db.Column(db.Text)  # JSON string
    in_stock = db.Column(db.Boolean, default=True)
    featured = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'brand': self.brand,
            'category': self.category,
            'price': float(self.price),
            'original_price': float(self.original_price) if self.original_price else None,
            'description': self.description,
            'short_description': self.short_description,
            'main_feature': self.main_feature,
            'specifications': json.loads(self.specifications) if self.specifications else {},
            'features': json.loads(self.features) if self.features else [],
            'images': json.loads(self.images) if self.images else [],
            'in_stock': self.in_stock,
            'featured': self.featured,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }
    
    def set_specifications(self, specs_dict):
        self.specifications = json.dumps(specs_dict)
    
    def set_features(self, features_list):
        self.features = json.dumps(features_list)
    
    def set_images(self, images_list):
        self.images = json.dumps(images_list)

