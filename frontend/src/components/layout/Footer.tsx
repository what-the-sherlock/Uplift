

export default function Footer() {
  return (
    <footer className="glass border-t border-white/10 mt-12">
      <div className="container mx-auto px-4 py-6 text-center text-gray-400">
        <p>&copy; {new Date().getFullYear()} Uplift. A Decentralized Funding Platform. Elevating Causes, Empowering Communities</p>
      </div>
    </footer>
  );
}