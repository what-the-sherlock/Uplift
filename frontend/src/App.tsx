import { Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Home from './pages/Home';
import CreateCampaignPage from './pages/CreateCampaign';
import CampaignDetailsPage from './pages/CampaignDetails';

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/create" element={<CreateCampaignPage />} />
        <Route path="/campaign/:address" element={<CampaignDetailsPage />} />
      </Routes>
    </Layout>
  );
}

export default App;