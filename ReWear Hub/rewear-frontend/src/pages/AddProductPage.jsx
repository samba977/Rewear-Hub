import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../styles/AddProductPage.css';
import { useAuth } from '../context/AuthContext';

const AddProductPage = () => {
  const { auth } = useAuth();
  const token = auth?.token;

  const [form, setForm] = useState({
    title: '',
    description: '',
    price: '',
    condition: 'used',
    size: '',
    category: '',
    material: '',
    photos: [],
  });

  const [categories, setCategories] = useState([]);
  const [preview, setPreview] = useState([]);
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await axios.get('http://localhost:8080/api/v1/categories', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setCategories(res.data);
      } catch (err) {
        console.error('Error fetching categories', err);
        setMessage('❌ Unauthorized: Please login as admin or seller.');
      }
    };
    if (token) fetchCategories();
  }, [token]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    setForm({ ...form, photos: files });
    setPreview(files.map((file) => URL.createObjectURL(file)));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');

    if (!token) {
      setMessage('❌ You must be logged in to add a product.');
      return;
    }

    if (form.price <= 0) {
      setMessage('❌ Price must be greater than 0.');
      return;
    }

    setIsLoading(true);

    const data = new FormData();
    data.append('title', form.title.trim());
    data.append('description', form.description.trim());
    data.append('price', form.price);
    data.append('condition', form.condition);
    data.append('size', form.size);
    data.append('category', form.category);
    data.append('material', form.material);
    form.photos.forEach((photo) => {
      data.append('photos', photo);
    });

    try {
      await axios.post('http://localhost:8080/api/v1/products', data, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      });
      setMessage('✅ Product added successfully!');
      setForm({
        title: '',
        description: '',
        price: '',
        condition: 'used',
        size: '',
        category: '',
        material: '',
        photos: [],
      });
      setPreview([]);
    } catch (err) {
      console.error(err);
      setMessage('❌ Failed to add product.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="add-product-page">
      <h2>List a Product for Sale</h2>
      {message && <p className="message">{message}</p>}
      <form onSubmit={handleSubmit} className="product-form">
        <input
          type="text"
          name="title"
          value={form.title}
          onChange={handleChange}
          placeholder="Product Title"
          required
        />
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          placeholder="Description (optional)"
        />
        <input
          type="number"
          name="price"
          value={form.price}
          onChange={handleChange}
          placeholder="Price (Rs)"
          required
        />

        <select name="condition" value={form.condition} onChange={handleChange}>
          <option value="used">Used</option>
          <option value="new">New</option>
        </select>

        <select name="size" value={form.size} onChange={handleChange}>
          <option value="">Select Size</option>
          <option value="XS">XS</option>
          <option value="S">S</option>
          <option value="M">M</option>
          <option value="L">L</option>
          <option value="XL">XL</option>
        </select>

        <select name="category" value={form.category} onChange={handleChange} required>
          <option value="">Select Category</option>
          {categories.map((cat) => (
            <option key={cat._id} value={cat._id}>
              {cat.name}
            </option>
          ))}
        </select>

        <select name="material" value={form.material} onChange={handleChange}>
          <option value="">Select Material</option>
          <option value="cotton">Cotton</option>
          <option value="wool">Wool</option>
          <option value="denim">Denim</option>
          <option value="silk">Silk</option>
          <option value="leather">Leather</option>
          <option value="polyester">Polyester</option>
        </select>

        <input type="file" multiple accept="image/*" onChange={handleImageUpload} />
        <div className="image-preview">
          {preview.map((img, idx) => (
            <img key={idx} src={img} alt={`preview-${idx}`} />
          ))}
        </div>
        <button type="submit" disabled={isLoading}>
          {isLoading ? 'Uploading...' : 'Add Product'}
        </button>
      </form>
    </div>
  );
};

export default AddProductPage;
