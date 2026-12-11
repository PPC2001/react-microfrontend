const products = [
  { id: 1, name: "MacBook Air", price: 100000 },
  { id: 2, name: "iPhone 17", price: 80000 },
  { id: 3, name: "Samsung Galaxy", price: 65000 },
];

const Products = () => {
  return (
    <div>
      <h2>Products Microfrontend</h2>

      {products.map((product) => (
        <div key={product.id}>
          <h3>{product.name}</h3>
          <p>₹{product.price.toLocaleString("en-IN")}</p>
        </div>
      ))}
    </div>
  );
};

export default Products;