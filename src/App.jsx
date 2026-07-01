import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import MyCourses from "./pages/MyCourses";
import CourseDetails from "./pages/CourseDetails";

const PrivateRoute = ({ children }) => {
  const token = localStorage.getItem("access_token");
  return token ? children : <Navigate to="/" replace />;
};

function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/courses" element={<PrivateRoute><MyCourses /></PrivateRoute>} />
      <Route path="/courses/:id" element={<PrivateRoute><CourseDetails /></PrivateRoute>} />
    </Routes>
  );
}

export default App;