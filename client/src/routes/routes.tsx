import { createBrowserRouter } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout';
import FullGraphPage from '../pages/FullGraphPage';
import LineageFinderPage from '../pages/LineageFinderPage';
import ImpactAnalysisPage from '../pages/ImpactAnalysisPage';

export const router = createBrowserRouter([
    {
        path: '/',
        element: <AppLayout />,
        children: [
            {
                index: true,
                element: <FullGraphPage />
            },
            {
                path: 'finder',
                element: <LineageFinderPage />
            },
            {
                path: 'impact',
                element: <ImpactAnalysisPage />
            }
        ]
    }
]);
