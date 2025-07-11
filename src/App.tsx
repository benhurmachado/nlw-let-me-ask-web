import { BrowserRouter, Route, Routes } from "react-router-dom"
import { QueryClientProvider, QueryClient } from "@tanstack/react-query"
import { CreateRoom } from "./pages/create-room"
import { Room } from "./pages/room"

const queryCliente = new QueryClient()

function App() {
  return (
    <QueryClientProvider client={queryCliente}>
    <BrowserRouter>
      <Routes>
        <Route element={<CreateRoom/>} index />
        <Route element={<Room/>} path="/rooms/:id" />
      </Routes>
    </BrowserRouter>
    </QueryClientProvider>
  )
}

export default App
