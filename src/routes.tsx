import type { RouteRecord } from 'vite-react-ssg'
import App from './App'
import BookPage from './pages/BookPage'
import ContentPage from './pages/ContentPage'
import Privacy from './pages/Privacy'
import ThankYou from './pages/ThankYou'
import NotFound from './pages/NotFound'

export const routes: RouteRecord[] = [
  {
    path: '/',
    element: <App />,
  },
  {
    path: '/book',
    element: <BookPage />,
  },
  {
    path: '/solutions/ai-automation-india',
    element: <ContentPage pageKey="aiAutomation" />,
  },
  {
    path: '/solutions/custom-crm-erp-india',
    element: <ContentPage pageKey="customCrmErp" />,
  },
  {
    path: '/guides/whatsapp-ai-chatbot-crm-india',
    element: <ContentPage pageKey="whatsappChatbotGuide" />,
  },
  {
    path: '/guides/custom-crm-vs-saas-indian-smbs',
    element: <ContentPage pageKey="crmVsSaasGuide" />,
  },
  {
    path: '/about',
    element: <ContentPage pageKey="about" />,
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
