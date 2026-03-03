import React from 'react'

import LandingPage from './pages/LandingPage'
import { BrowserRouter, Routes ,Route } from 'react-router-dom'
import SignIn from './pages/SignIn'
import { AuthProvider } from './context/AuthContext'
import { LocationProvider } from './context/LocationContext'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import NotFound from './pages/NotFound'
import CreateTrip from './PlanTrip/CreateTrip'
import TripDetails from './PlanTrip/TripDetails'
import Transport from './PlanTrip/Transport'
import FlightSearch from './PlanTrip/FlightSearch'
import Trains from './pages/Trains'


const App = () => {
  return (
    <div className="">
      <AuthProvider>
        <LocationProvider>
          <BrowserRouter>
            <Routes>
              <Route path='/' element={<LandingPage/>}/>
              <Route path='/signin' element={<SignIn/>}/>
              <Route path='/c-t' element={<CreateTrip/>}/>
              <Route path='/login' element={<Login/>}/>
              <Route path='/dashboard' element={<Dashboard/>}/>
              <Route path="/trip-details" element={<TripDetails/>} />
              <Route path='/transport' element={<Transport/>}/>
              <Route path="/flights" element={<FlightSearch />} />
              <Route path="/trains" element={<Trains />} />
              <Route path='*' element={<NotFound/>}/>
            </Routes>
          </BrowserRouter>
        </LocationProvider>
      </AuthProvider>
    </div>
  )
}

export default App
