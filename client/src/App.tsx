import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from '@/components/Layout';
import Overview from '@/pages/Overview';
import Transactions from '@/pages/Transactions';
import Categories from '@/pages/Categories';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Overview />} />
        <Route path="transactions" element={<Transactions />} />
        <Route path="categories" element={<Categories />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
