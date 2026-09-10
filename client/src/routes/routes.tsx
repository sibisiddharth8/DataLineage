import { createHashRouter } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout';
import FullGraphPage from '../pages/FullGraphPage';
import LineageFinderPage from '../pages/LineageFinderPage';
import ImpactAnalysisPage from '../pages/ImpactAnalysisPage';
import ComponentsPage from '../pages/ComponentsPage';

export const router = createHashRouter([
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
            },
            {
                path: 'components',
                element: <ComponentsPage />
            }
        ]
    }
]);
