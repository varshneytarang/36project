import type { RouteRecord } from 'vite-react-ssg'
import App from './App'
import Privacy from './pages/Privacy'
import ThankYou from './pages/ThankYou'
import NotFound from './pages/NotFound'

export const routes: RouteRecord[] = [
  {
    path: '/',
    element: <App />,
  },
  {
    path: '/privacy',
    element: <Privacy />,
  },
  {
    path: '/thank-you',
    element: <ThankYou />,
  },
  {
    path: '/404.html',
    element: <NotFound />,
  },
  {
    path: '*',
    element: <NotFound />,
  },
]
