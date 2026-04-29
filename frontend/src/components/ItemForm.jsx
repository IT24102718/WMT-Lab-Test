import { useState } from "react";

function ItemForm({ initialValues, onSubmit, submitText }) {
  const [formData, setFormData] = useState(() => {
    const defaults = {
      name: "",
      category: "",
      price: "",
      discountPercentage: "",
      description: "",
      imageUrl: "",
    };

    if (!initialValues) return defaults;

    return {
      ...defaults,
      ...initialValues,
      price:
        initialValues.price === 0 || initialValues.price
          ? String(initialValues.price)
          : "",
      discountPercentage:
        initialValues.discountPercentage === 0 || initialValues.discountPercentage
          ? String(initialValues.discountPercentage)
          : "",
    };
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      price: Number(formData.price),
      discountPercentage: Number(formData.discountPercentage),
    });
  };

  return (
    <form className="form-card" onSubmit={handleSubmit}>
      <h2>{submitText}</h2>

      <label>Item Name</label>
      <input name="name" value={formData.name} onChange={handleChange} required />

      <label>Category</label>
      <input name="category" value={formData.category} onChange={handleChange} required />

      <label>Price</label>
      <input
        type="number"
        name="price"
        value={formData.price}
        onChange={handleChange}
        required
      />

      <label>Discount Percentage</label>
      <input
        type="number"
        name="discountPercentage"
        value={formData.discountPercentage}
        onChange={handleChange}
        min="0"
        max="100"
        step="0.01"
        required
      />

      <label>Description</label>
      <textarea
        name="description"
        rows="4"
        value={formData.description}
        onChange={handleChange}
        required
      />

      <label>Image URL</label>
      <input name="imageUrl" value={formData.imageUrl} onChange={handleChange} />

      <button className="btn primary" type="submit">{submitText}</button>
    </form>
  );
}

export default ItemForm;