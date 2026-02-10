
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute, RoleRoute } from './components';
import { MainLayout } from './shared/layout';
import { Login, Register } from './features/auth';
import { TicketsList, TicketDetail, TicketCreate } from './features/tickets';
import { ClientsList } from './features/clients';
import { TeamList } from './features/team';
import { AuditLogsList } from './features/audit-logs';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Routes>
            {/* Authentication Routes */}
            <Route path="/auth/login" element={<Login />} />
            <Route path="/auth/register" element={<Register />} />

            {/* Protected Routes */}
            <Route path="/" element={
              <ProtectedRoute>
                <MainLayout />
              </ProtectedRoute>
            }>
              {/* Default redirect to tickets */}
              <Route index element={<Navigate to="/tickets" replace />} />
              
              {/* Ticket Routes */}
              <Route path="tickets" element={<TicketsList />} />
              <Route path="tickets/create" element={<TicketCreate />} />
              <Route path="tickets/:id" element={<TicketDetail />} />
              
              {/* Client Routes - Agent+ only */}
              <Route path="clients" element={
                <RoleRoute allowedRoles={['1', '2']}>
                  <ClientsList />
                </RoleRoute>
              } />
              
              {/* Team Routes - Admin only */}
              <Route path="team" element={
                <RoleRoute allowedRoles={['2']}>
                  <TeamList />
                </RoleRoute>
              } />
              
              {/* Audit Log Routes - Admin only */}
              <Route path="audit-logs" element={
                <RoleRoute allowedRoles={['2']}>
                  <AuditLogsList />
                </RoleRoute>
              } />
            </Route>

            {/* Fallback route */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;