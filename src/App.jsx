import './App.css';
import { BrowserRouter, Route, Routes } from 'react-router';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import ProtectedRoute from './components/protected/Protected.jsx';
import MainLayout from './components/layout/MainLayout.jsx';

import HomePage from './components/homePage/HomePage.jsx';
import Login from './components/login/Login.jsx';
import Register from './components/register/Register.jsx';
import ForgotPassword from './components/passwordReset/ForgotPassword.jsx';
import ResetPassword from './components/passwordReset/ResetPassword.jsx';
import DashboardMain from './components/dashboard/DashboardMain.jsx';

import JobOffers from './components/jobOffers/JobOffers.jsx';
import JobOfferDetails from './components/jobOffers/JobOfferDetails.jsx';
import ManageJobOffers from './components/jobOffers/ManageJobOffers.jsx';
import JobOfferForm from './components/jobOffers/JobOfferForm.jsx';

import MyApplications from './components/applications/MyApplications.jsx';
import ManageApplications from './components/applications/ManageApplications.jsx';
import ApplicationDetails from './components/applications/ApplicationDetails.jsx';

import ManageCompanies from './components/companies/ManageCompanies.jsx';
import CompanyDetails from './components/companies/CompanyDetails.jsx';
import CompanyForm from './components/companies/CompanyForm.jsx';

import Users from './components/users/Users.jsx';
import UserDetails from './components/users/UserDetails.jsx';
import NewUser from './components/users/NewUser.jsx';
import EditUser from './components/users/EditUser.jsx';

import Profile from './components/profile/Profile.jsx';
import Notifications from './components/notifications/Notifications.jsx';
import Forbidden from './components/ui/Forbidden.jsx';
import NotFound from './components/ui/notFound/NotFound.jsx';

import AboutUs from './pages/AboutUs.jsx';
import Contact from './pages/Contact.jsx';
import Inquiries from './pages/Inquiries.jsx';

const ALL_ROLES = ['Admin', 'Candidate', 'Recruiter'];
const STAFF_ROLES = ['Admin', 'Recruiter'];

function App() {
  return (
    <BrowserRouter>
      <ToastContainer position="top-right" autoClose={3500} />
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/inquiries" element={<Inquiries />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/about-us" element={<AboutUs />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute roles={ALL_ROLES}>
                <DashboardMain />
              </ProtectedRoute>
            }
          />

          <Route
            path="/jobs"
            element={
              <ProtectedRoute roles={ALL_ROLES}>
                <JobOffers />
              </ProtectedRoute>
            }
          />

          <Route
            path="/jobs/:id"
            element={
              <ProtectedRoute roles={ALL_ROLES}>
                <JobOfferDetails />
              </ProtectedRoute>
            }
          />

          <Route
            path="/my-applications"
            element={
              <ProtectedRoute roles={['Candidate']}>
                <MyApplications />
              </ProtectedRoute>
            }
          />

          <Route
            path="/applications"
            element={
              <ProtectedRoute roles={STAFF_ROLES}>
                <ManageApplications />
              </ProtectedRoute>
            }
          />

          <Route
            path="/applications/:id"
            element={
              <ProtectedRoute roles={ALL_ROLES}>
                <ApplicationDetails />
              </ProtectedRoute>
            }
          />

          <Route
            path="/profile"
            element={
              <ProtectedRoute roles={ALL_ROLES}>
                <Profile />
              </ProtectedRoute>
            }
          />

          <Route
            path="/notifications"
            element={
              <ProtectedRoute roles={ALL_ROLES}>
                <Notifications />
              </ProtectedRoute>
            }
          />

          <Route
            path="/manage/jobs"
            element={
              <ProtectedRoute roles={STAFF_ROLES}>
                <ManageJobOffers />
              </ProtectedRoute>
            }
          />

          <Route
            path="/manage/jobs/new"
            element={
              <ProtectedRoute roles={['Recruiter']}>
                <JobOfferForm />
              </ProtectedRoute>
            }
          />

          <Route
            path="/manage/jobs/:id/edit"
            element={
              <ProtectedRoute roles={STAFF_ROLES}>
                <JobOfferForm />
              </ProtectedRoute>
            }
          />

          <Route
            path="/companies/:id"
            element={
              <ProtectedRoute roles={ALL_ROLES}>
                <CompanyDetails />
              </ProtectedRoute>
            }
          />

          <Route
            path="/manage/companies"
            element={
              <ProtectedRoute roles={STAFF_ROLES}>
                <ManageCompanies />
              </ProtectedRoute>
            }
          />

          <Route
            path="/manage/companies/new"
            element={
              <ProtectedRoute roles={['Recruiter']}>
                <CompanyForm />
              </ProtectedRoute>
            }
          />

          <Route
            path="/manage/companies/:id"
            element={
              <ProtectedRoute roles={STAFF_ROLES}>
                <CompanyDetails />
              </ProtectedRoute>
            }
          />

          <Route
            path="/manage/companies/:id/edit"
            element={
              <ProtectedRoute roles={STAFF_ROLES}>
                <CompanyForm />
              </ProtectedRoute>
            }
          />

          <Route
            path="/manage/users"
            element={
              <ProtectedRoute roles={['Admin']}>
                <Users />
              </ProtectedRoute>
            }
          />

          <Route
            path="/manage/users/new"
            element={
              <ProtectedRoute roles={['Admin']}>
                <NewUser />
              </ProtectedRoute>
            }
          />

          <Route
            path="/manage/users/:id"
            element={
              <ProtectedRoute roles={['Admin']}>
                <UserDetails />
              </ProtectedRoute>
            }
          />

          <Route
            path="/manage/users/:id/edit"
            element={
              <ProtectedRoute roles={['Admin']}>
                <EditUser />
              </ProtectedRoute>
            }
          />

          <Route path="/unauthorized" element={<Forbidden />} />
        </Route>

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
