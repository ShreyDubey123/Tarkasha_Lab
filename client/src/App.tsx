import { Link, Navigate, Route, Routes } from 'react-router-dom';
import Dashboard from './components/Dashboard/Dashboard';
import TaskForm from './components/TaskForm/TaskForm';

function App() {
  return (
    <div className="app-layout">
      <header className="app-header">
        <div className="app-header-inner">
          <Link to="/" className="brand-link">
            <span className="brand-badge" aria-hidden="true">
              TT
            </span>
            <span>Mini Task Tracker</span>
          </Link>
          <nav aria-label="Primary navigation">
            <Link to="/" className="btn btn-secondary btn-sm">
              Dashboard
            </Link>
          </nav>
        </div>
      </header>

      <main className="app-main">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/tasks/new" element={<TaskForm />} />
          <Route path="/tasks/edit/:id" element={<TaskForm />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
