import type { MouseEventHandler } from 'react';
import type { User } from '../../types/User';
import isAdmin from '../../utils/isAdmin';
import { Link } from 'react-router-dom';
import './AccountMenu.css';
import { BiCaretDown } from 'react-icons/bi';

type AccountMenuProps = {
  user: User;
  signOutFunction: MouseEventHandler;
};

export default function AccountMenu({ user, signOutFunction }: Readonly<AccountMenuProps>) {
  return (
    <li className="dropdown nav-button">
      <button className="dropdown-button">
        Account <BiCaretDown />
      </button>
      <div className="dropdown-content">
        {isAdmin(user) && <Link to="/admin">Admin</Link>}
        <Link to="/account">Settings</Link>
        <button type="button" onClick={signOutFunction}>
          Sign Out
        </button>
      </div>
    </li>
  );
}
