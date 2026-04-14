import { Suspense } from 'react'
import { RouterProvider, createBrowserRouter } from 'react-router-dom'
import { appRoutes } from './components/app/router/routes'

const router = createBrowserRouter(appRoutes)

function App() {
  return (
    <Suspense fallback={<div className="route-fallback route-fallback--full">Загрузка…</div>}>
      <RouterProvider router={router} />
    </Suspense>
  )
}

export default App
