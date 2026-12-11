import { Suspense, lazy } from "react";

const Products = lazy(() => import("products/Products"));

const Cart = lazy(() => import("cart/Cart"));

function App() {
  return (
    <div style={{ padding: "30px" }}>
      <h1>My E-commerce Application</h1>

      <nav>
        <a href="#products">Products</a> |{" "}
        <a href="#cart">Cart</a>
      </nav>

      <hr />

      <section id="products">
        <Suspense fallback={<p>Loading Products...</p>}>
          <Products />
        </Suspense>
      </section>

      <hr />

      <section id="cart">
        <Suspense fallback={<p>Loading Cart...</p>}>
          <Cart />
        </Suspense>
      </section>
    </div>
  );
}

export default App;