const Product = require('../models/Product');

class ProductRepository {
  async findAll() {
    return await Product.find().populate('category');
  }

  async findById(id) {
    return await Product.findById(id).populate('category');
  }

  async create(data) {
    return await Product.create(data);
  }

  async update(id, data) {
    return await Product.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  }

  async delete(id) {
    return await Product.findByIdAndDelete(id);
  }
}

module.exports = new ProductRepository();
