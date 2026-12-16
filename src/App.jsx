import { Routes, Route } from "react-router-dom";
import PublicLayout from "./layouts/PublicLayout";
import AdminLayout from "./layouts/AdminLayout";
import ProtectedRoute from "./routes/ProtectedRoute";
import LandingPage from "./pages/LandingPage";
import AuthPage from "./pages/AuthPage";
import AwardsPage from "./pages/AwardsPage";
import NominationPage from "./pages/NominationPage";
import CustomerDashboard from "./pages/CustomerDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import AdminNominations from "./pages/AdminNominations";
import AdminAwards from "./pages/AdminAwards";
import AdminUsers from "./pages/AdminUsers";
import ProfilePage from "./pages/ProfilePage";
import NotFound from "./pages/NotFound";
export default function App() {
    return (
        <Routes>
            <Route element={<PublicLayout/>}>
                <Route index element={<LandingPage/>}/>
                <Route path="awards" element={<AwardsPage/>}/>
                <Route element={<ProtectedRoute/>}>
                    <Route path="nominate" element={<NominationPage/>}/>
                    <Route path="my-nominations" element={<CustomerDashboard/>}/>
                </Route>
                <Route path="*" element={<NotFound/>}/>
            </Route>
            <Route path="/login" element={<AuthPage mode="login"/>}/>
            <Route path="/register" element={<AuthPage mode="register"/>}/>
            <Route element={<ProtectedRoute admin/>}>
                <Route path="/admin" element={<AdminLayout />}>
                    <Route index element={<AdminDashboard />} />
                    <Route path="nominations" element={<AdminNominations />} />
                    <Route path="awards" element={<AdminAwards />} />
                    <Route path="users" element={<AdminUsers />} />
                    <Route path="profile" element={<ProfilePage />} />
                </Route>
            </Route>
        </Routes>
    ); 
}
