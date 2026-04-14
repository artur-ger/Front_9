import type { RouteObject } from 'react-router-dom'
import AppLayout from '../../../layouts/AppLayout'
import { ChatPage, HomePage } from './lazyPages'

export const appRoutes: RouteObject[] = [
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'chat/:id', element: <ChatPage /> },
    ],
  },
]
