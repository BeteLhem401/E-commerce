const productRepository = require('../repositories/productRepository');
const { AppError } = require('@ecommerce/error-handler');

class ProductService {
  async getAllProducts() {
    return await productRepository.findAll();
  }

  async getProduct(id) {
    const product = await productRepository.findById(id);
    if (!product) throw new AppError('No product found with that ID', 404);
    return product;
  }

  async createProduct(data) {
    return await productRepository.create(data);
  }

  async updateProduct(id, data) {
    const product = await productRepository.update(id, data);
    if (!product) throw new AppError('No product found with that ID', 404);
    return product;
  }

  async deleteProduct(id) {
    const product = await productRepository.delete(id);
    if (!product) throw new AppError('No product found with that ID', 404);
    return product;
  }
}

module.exports = new ProductService();
