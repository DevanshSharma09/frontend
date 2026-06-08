import React, { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Login from '../screens/Login'
import Register from '../screens/Register'
import Home from '../screens/Home'
import Project from '../screens/Project'
import UserAuth from '../auth/UserAuth'

const Landing = lazy(() => import('../screens/Landing'))

const AppRoutes = () => {
  return (
    <BrowserRouter>
        <Routes>
            <Route path='/' element={<Suspense fallback={<div className='min-h-screen bg-white' />}><Landing /></Suspense>} />
            <Route path='/workspace' element={<UserAuth><Home /></UserAuth>} />
            <Route path='/login' element={<Login/>} />
            <Route path='/register' element={<Register/>} />
            <Route path='/project' element={<UserAuth><Project/></UserAuth>} />
        </Routes>
    </BrowserRouter>
  )
}

export default AppRoutes
