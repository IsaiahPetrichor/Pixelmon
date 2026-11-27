import './App.css';
import { Link, Navigate, redirect, Route, Routes, useNavigate } from 'react-router-dom';
import Home from './pages/Home/Home';
import Regions from './pages/Regions/Regions';
import Admin from './pages/Admin/Admin';
import Login from './pages/Login/Login';
import { useEffect, useMemo, useState, type MouseEventHandler } from 'react';
import { IconContext } from 'react-icons';
import { authenticatedFetch, clearAuthTokens } from './apiClient';
import isAdmin from './utils/isAdmin';
import type { User } from './types/User';
import AccountMenu from './components/AccountMenu/AccountMenu';

const authTokenKey = import.meta.env.VITE_AUTH_STORAGE_KEY;

function App() {
  const iconStyle = useMemo(() => {
    return {
      style: {
        verticalAlign: 'middle',
      },
    };
  }, []);

  return (
    <IconContext.Provider value={iconStyle}>
      <AuthenticatedApp />
    </IconContext.Provider>
  );
}

function AuthenticatedApp() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(() => Boolean(sessionStorage.getItem(authTokenKey)));

  useEffect(() => {
    if (!sessionStorage.getItem(authTokenKey)) return;

    authenticatedFetch('/AdminAuth/validate')
      .then(async (response) => {
        if (!response.ok) throw new Error('Invalid session');

        const result: { user: User } = await response.json();
        setUser(result.user);
      })
      .catch(() => {
        clearAuthTokens();
        setUser(null);
      })
      .finally(() => setAuthLoading(false));
  }, []);

  async function handleSignOut() {
    clearAuthTokens();
    setUser(null);
    try {
      await navigate('/');
    } catch {
      console.error('Failed to navigate after logout');
      redirect('/');
    }
  }

  return (
    <>
      <header>
        <h1>Tempest Realms Pixelmon</h1>
        <nav>
          <ul>
            <li>
              <Link to="/">Home</Link>
            </li>
            <li>
              <Link to="/regions">Region Progress</Link>
            </li>
            <GetAccountNav authLoading={authLoading} user={user} signOutFunction={handleSignOut} />
          </ul>
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/regions" element={<Regions />} />
          <Route path="/login" element={<Login onAuthenticated={setUser} />} />
          <Route path="/account" element={<p>page under contruction</p>} />
          <Route path="/admin" element={<GetAdminPage authLoading={authLoading} user={user} />} />
        </Routes>
      </main>
      <footer>
        <p>
          Contact us on Discord: <a href="https://discord.gg/RwugPQbMjQ">discord.gg/TempestRealms</a>
        </p>
      </footer>
    </>
  );
}

type GetAdminPageProps = {
  authLoading: boolean;
  user: User | null;
};

function GetAdminPage({ authLoading, user }: Readonly<GetAdminPageProps>) {
  if (authLoading) return <p>Checking access...</p>;
  return isAdmin(user) ? <Admin /> : <Navigate to="/login" replace />;
}

type GetAccountNavProps = {
  authLoading: boolean;
  user: User | null;
  signOutFunction: MouseEventHandler;
};

function GetAccountNav({ authLoading, user, signOutFunction }: Readonly<GetAccountNavProps>) {
  if (authLoading) return;
  return user ? (
    <AccountMenu user={user} signOutFunction={signOutFunction} />
  ) : (
    <li>
      <Link to="/login">Login</Link>
    </li>
  );
}

export default App;
