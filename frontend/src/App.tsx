import { useState } from "react";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import SignupPage from "./pages/SignupPage";

function HomePage() {
  const [count, setCount] = useState(0);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-4">
      <h1 className="text-4xl font-bold mb-6">Welcome to Vite + React</h1>

      <div className="mb-6">
        <button
          onClick={() => setCount((count) => count + 1)}
          className="px-6 py-3 bg-amber-700 text-white rounded-lg hover:bg-amber-800 transition"
        >
          Count is {count}
        </button>
      </div>

      <p className="mb-6 text-gray-700">
        Edit <code>src/App.tsx</code> and save to test HMR.
      </p>

      <Link
        to="/signup"
        className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
      >
        Go to Signup
      </Link>
    </div>
  );
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/signup" element={<SignupPage />} />
      </Routes>
    </Router>
  );
}

export default App;
