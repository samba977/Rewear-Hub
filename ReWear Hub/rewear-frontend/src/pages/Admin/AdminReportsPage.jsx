// src/pages/Admin/AdminReportsPage.jsx

import React, { useEffect, useState, useMemo } from 'react';
import axios from 'axios';
import '../../styles/AdminReportsPage.css';

const API = import.meta.env?.VITE_API_BASE || 'http://localhost:8080';

const AdminReportsPage = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errMsg, setErrMsg] = useState('');

  const auth = useMemo(() => JSON.parse(localStorage.getItem('auth')) || {}, []);
  const token = auth?.token;

  const getAvatarUrl = (user) => {
    if (user?.avatar) return `${API}/${user.avatar}`;
    const name = encodeURIComponent(user?.fullName || 'Deleted User');
    return `https://ui-avatars.com/api/?name=${name}&background=E5E7EB&color=111827`;
  };

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const { data } = await axios.get(`${API}/api/v1/admin/reports`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const safe = (Array.isArray(data) ? data : [])
          .filter(Boolean)
          .map((r) => ({
            ...r,
            reportedUser: r?.reportedUser || null,
            reportedBy: r?.reportedBy || null,
          }))
          .sort((a, b) => new Date(b?.createdAt) - new Date(a?.createdAt));
        setReports(safe);
      } catch (err) {
        console.error('Failed to fetch reports:', err);
        setErrMsg('Failed to load reports');
      } finally {
        setLoading(false);
      }
    };
    if (token) fetchReports();
    else {
      setErrMsg('Unauthorized');
      setLoading(false);
    }
  }, [token]);

  const handleDelete = async (reportId) => {
    try {
      await axios.delete(`${API}/api/v1/admin/reports/${reportId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setReports((prev) => prev.filter((r) => r._id !== reportId));
    } catch (err) {
      console.error('Failed to delete report:', err);
      setErrMsg('Failed to delete report');
    }
  };

  if (loading) {
    return (
      <div className="admin-reports-container">
        <h1>Seller Reports</h1>
        <p>Loading…</p>
      </div>
    );
  }

  return (
    <div className="admin-reports-container">
      <h1>Seller Reports</h1>
      {errMsg && <p className="error-msg">{errMsg}</p>}

      {reports.length === 0 ? (
        <p className="no-reports">No reports found.</p>
      ) : (
        <div className="reports-table-wrapper">
          <table className="reports-table">
            <thead>
              <tr>
                <th>Reported User</th>
                <th>Phone</th>
                <th>Email</th>
                <th>Reason</th>
                <th>Reported By</th>
                <th>Reported At</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {reports.map((report) => {
                const ru = report.reportedUser; // may be null
                const rb = report.reportedBy;   // may be null
                return (
                  <tr key={report._id}>
                    <td>
                      <div className="user-cell">
                        <img
                          src={getAvatarUrl(ru)}
                          alt="avatar"
                          className="avatar"
                          onError={(e) => {
                            e.currentTarget.src = getAvatarUrl(ru);
                          }}
                        />
                        <span>{ru?.fullName || 'Deleted User'}</span>
                      </div>
                    </td>
                    <td>{ru?.phone || '—'}</td>
                    <td>{ru?.email || '—'}</td>
                    <td>{report.reason || '—'}</td>
                    <td>{rb?.fullName || 'Unknown'}</td>
                    <td>{report.createdAt ? new Date(report.createdAt).toLocaleString() : '—'}</td>
                    <td>
                      <button
                        className="delete-btn"
                        onClick={() => handleDelete(report._id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminReportsPage;
