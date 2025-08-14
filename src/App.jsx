import React from 'react'
import Login from'./components/Login'
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import Repos from './components/Repos'
import RepoFiles from './components/RepoFiles'

function App() {
  return (
    <>
<BrowserRouter>  
<Routes>
  <Route path="/repos" element={<Repos/>}/>
  <Route path="/repos/:owner/:repo" element={<RepoFiles />} />
  <Route path="/login" element={<Login />} />

</Routes>
 </BrowserRouter> 
    </>
  )
}

export default App