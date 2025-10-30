// src/components/Footer.tsx
export default function Footer() {
  return (
    <footer className="w-full bg-gray-900 text-gray-300 py-4 text-center mt-10">
      © {new Date().getFullYear()} ProjHub. All rights reserved.
    </footer>
  );
}
