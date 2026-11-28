import { Outlet } from 'react-router';
import Header from './Header';
import Footer from './Footer';

const MainLayout = () => (
  <div>
    <Header />
    <main className="jl-main">
      <Outlet />
    </main>
    <Footer />
  </div>
);

export default MainLayout;
