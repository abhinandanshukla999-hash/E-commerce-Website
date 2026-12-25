import React from 'react'
import Header from './Components/Header';
import Nav from './Components/Nav';
import { BrowserRouter, Routes, Route } from 'react-router'
function App() {
  return (
    <div>
      <BrowserRouter>
        <Routes>
          <Route path='/header' element={<Header />} />
          <Route path='/nav' element={<Nav />} />

        </Routes>
      </BrowserRouter>

    </div>
  )
}

export default App;