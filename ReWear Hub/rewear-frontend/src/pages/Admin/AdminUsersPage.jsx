import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import '../../styles/AdminUsersPage.css';

const AdminUsersPage = () => {
  const [users, setUsers] = useState([]);
  const token = JSON.parse(localStorage.getItem('auth'))?.token;

  const fetchUsers = useCallback(async () => {
    try {
      const { data } = await axios.get('http://localhost:8080/api/v1/admin/users', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUsers(data);
    } catch (err) {
      console.error('Failed to fetch users:', err);
    }
  }, [token]);

  const toggleSuspend = async (id) => {
    try {
      await axios.put(
        `http://localhost:8080/api/v1/admin/users/${id}/suspend`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchUsers();
    } catch (err) {
      console.error('Suspend toggle failed:', err);
    }
  };

  const deleteUser = async (id) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    try {
      await axios.delete(`http://localhost:8080/api/v1/admin/users/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchUsers();
    } catch (err) {
      console.error('Failed to delete user:', err);
    }
  };

  const verifySeller = async (userId) => {
    try {
      const res = await axios.put(
        `http://localhost:8080/api/v1/admin/verify-seller/${userId}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert(res.data.message || 'Seller verified successfully');
      fetchUsers();
    } catch (err) {
      console.error('Seller verification failed:', err.response?.data || err.message);
      alert('Failed to verify seller');
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  return (
    <div className="admin-users-page">
      <h2>All Registered Users</h2>
      <div className="user-table">
        <table>
          <thead>
            <tr>
              <th>Full Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Seller?</th>
              <th>Suspended</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id}>
                <td>{u.fullName || u.name}</td>
                <td>{u.email}</td>
                <td>{u.role}</td>
                <td>
                  {u.sellerVerified
                    ? '✅ Verified'
                    : u.isSeller
                    ? '❌ Unverified'
                    : 'No'}
                </td>
                <td>{u.isSuspended ? 'Yes' : 'No'}</td>
                <td>
                  {u.role !== 'admin' && (
                    <>
                      <button onClick={() => toggleSuspend(u._id)}>
                        {u.isSuspended ? 'Reactivate' : 'Suspend'}
                      </button>
                      <button onClick={() => deleteUser(u._id)} className="delete-btn">
                        Delete
                      </button>
                      {u.isSeller && !u.sellerVerified && (
                        <button onClick={() => verifySeller(u._id)} className="verify-btn">
                          Verify Seller
                        </button>
                      )}
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminUsersPage;
