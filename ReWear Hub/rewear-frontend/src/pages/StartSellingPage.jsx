import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../styles/StartSellingPage.css';
import AddProductPage from './AddProductPage';
import { useAuth } from '../context/AuthContext';

const API_BASE = process.env.REACT_APP_API_BASE || 'http://localhost:8080';

const StartSellingPage = () => {
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState(1);
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState('');
  const [userId, setUserId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const { auth, setAuth } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    phone: '',
    address: '',
    city: '',
    region: '',
    postal: '',
    country: '',
    govIdType: 'Citizen ID',
    govIdNumber: '',
    bio: '',
    agree: false,
  });

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem('auth'));
    if (!stored?.token || !stored?.user?._id) {
      navigate('/login');
      return;
    }
    setUserId(stored.user._id);

    const load = async () => {
      try {
        const { data } = await axios.get(
          `${API_BASE}/api/v1/users/profile/${stored.user._id}`,
          { headers: { Authorization: `Bearer ${stored.token}` } }
        );
        if (data?.isSeller && data?.sellerVerified) {
          setStep(4);
        } else {
          setStep(1);
        }
      } catch {
        setStep(1);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [navigate]);

  const handlePhotoUpload = async () => {
    if (!photo) return alert('Please select a photo.');
    try {
      const token = auth?.token;
      const fd = new FormData();
      fd.append('avatar', photo);

      const { data } = await axios.post(
        `${API_BASE}/api/v1/users/avatar/${userId}`,
        fd,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const updatedUser = { ...auth.user, avatar: data.avatar };
      setAuth({ ...auth, user: updatedUser });
      localStorage.setItem('auth', JSON.stringify({ token: auth.token, user: updatedUser }));
      setStep(3);
    } catch (err) {
      console.error(err);
      alert('Avatar upload failed. Try again.');
    }
  };

  const validateForm = () => {
    if (form.name.trim().length < 2) return 'Name must be at least 2 characters.';
    if (!/^[+]?\d{7,15}$/.test(form.phone)) return 'Enter a valid phone number.';
    if (form.address.trim().length < 5) return 'Address must be at least 5 characters.';
    if (form.city.trim().length < 2) return 'City must be at least 2 characters.';
    if (form.govIdNumber.trim().length < 4) return 'Government ID number looks too short.';
    if (!form.agree) return 'You must agree to the seller terms.';
    return null;
  };

  const submitSellerForm = async (e) => {
    e.preventDefault();
    const err = validateForm();
    if (err) return alert(err);
    setSubmitting(true);
    try {
      const token = auth?.token;

      await axios.post(
        `${API_BASE}/api/v1/users/seller/application`,
        { ...form },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const { data } = await axios.put(
        `${API_BASE}/api/v1/users/verify-seller`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const finalUser = data?.user || auth.user;
      setAuth({ token, user: finalUser });
      localStorage.setItem('auth', JSON.stringify({ token, user: finalUser }));
      setStep(4);
    } catch (e2) {
      console.error(e2);
      alert('Submission failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="start-selling-container">
        <div className="loader" />
      </div>
    );
  }

  return (
    <div className="start-selling-container">
      <div className="page-card">
        <h1 className="page-title">
          Start Selling on <span>ReWear Hub</span>
        </h1>

        {step === 1 && (
          <section className="stage">
            <h2 className="stage-title">Verify your account to begin</h2>
            <p className="stage-text">Complete a quick, one-time verification to start listing products.</p>
            <div className="actions">
              <button className="primary-btn" onClick={() => setStep(2)}>Start Verification</button>
            </div>
            <ul className="bullet-points">
              <li>Upload a clear profile photo</li>
              <li>Fill out your seller details</li>
              <li>Agree to seller terms</li>
            </ul>
          </section>
        )}

        {step === 2 && (
          <section className="stage">
            <h2 className="stage-title">Upload a Profile Photo</h2>
            <p className="stage-text">A clear photo helps buyers trust your shop.</p>
            <div className="upload-wrap">
              <div className="avatar-preview">
                {preview ? <img src={preview} alt="Selected avatar" /> : <div className="avatar-placeholder">Preview</div>}
              </div>
              <label className="file-input">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      setPhoto(f);
                      setPreview(URL.createObjectURL(f));
                    }
                  }}
                />
                Choose Photo
              </label>
            </div>
            <div className="actions">
              <button className="ghost-btn" onClick={() => setStep(1)}>Back</button>
              <button className="primary-btn" onClick={handlePhotoUpload}>Upload & Continue</button>
            </div>
          </section>
        )}

        {step === 3 && (
          <section className="stage">
            <h2 className="stage-title">Seller Details</h2>
            <p className="stage-text">Tell us about yourself so buyers can discover you.</p>
            <form className="seller-form" onSubmit={submitSellerForm} noValidate>
              <div className="form-row">
                <div className="form-label req">Name</div>
                <div className="controls">
                  <input id="name" placeholder="e.g., John Doe" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                </div>
              </div>

              <div className="form-row">
                <div className="form-label req">Phone</div>
                <div className="controls">
                  <input id="phone" type="tel" placeholder="+977 9800000000" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
                </div>
              </div>

              <div className="form-row">
                <div className="form-label req">Address</div>
                <div className="controls">
                  <input id="address1" placeholder="Street Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} required />
                  <div className="controls two-up">
                    <input id="city" placeholder="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} required />
                    <input id="region" placeholder="Region / Province" value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })} />
                  </div>
                  <div className="controls two-up">
                    <input id="postal" placeholder="Postal / Zip Code" value={form.postal} onChange={(e) => setForm({ ...form, postal: e.target.value })} />
                    <select id="country" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })}>
                      <option value="">Country</option>
                      <option value="Nepal">Nepal</option>
                      <option value="India">India</option>
                      <option value="Bangladesh">Bangladesh</option>
                      <option value="Bhutan">Bhutan</option>
                      <option value="Sri Lanka">Sri Lanka</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="form-row">
                <div className="form-label">Government ID</div>
                <div className="controls two-up">
                  <select id="govType" value={form.govIdType} onChange={(e) => setForm({ ...form, govIdType: e.target.value })}>
                    <option>Citizen ID</option>
                    <option>Passport</option>
                    <option>Driver’s License</option>
                  </select>
                  <input id="govNum" placeholder="ID Number" value={form.govIdNumber} onChange={(e) => setForm({ ...form, govIdNumber: e.target.value })} />
                </div>
              </div>

              <div className="form-row">
                <div className="form-label">Short Bio</div>
                <div className="controls">
                  <textarea id="bio" rows={4} placeholder="Tell buyers about yourself, your products, shipping area…" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
                </div>
              </div>

              <div className="form-row">
                <div className="form-label req">Terms</div>
                <div className="controls">
                  <div className="check-wrap">
                    <input id="agree" type="checkbox" checked={form.agree} onChange={(e) => setForm({ ...form, agree: e.target.checked })} required />
                    <label htmlFor="agree">I agree to the Seller Terms & Policies</label>
                  </div>
                </div>
              </div>

              <div className="actions">
                <button type="button" className="ghost-btn" onClick={() => setStep(2)}>Back</button>
                <button type="submit" className="primary-btn" disabled={submitting}>
                  {submitting ? 'Submitting…' : 'Submit & Start Selling'}
                </button>
              </div>
            </form>
          </section>
        )}

        {step === 4 && (
          <section className="stage">
            <div className="banner success" style={{ marginBottom: 16 }}>
              <div className="tick">✓</div>
              <div>
                <h2 className="stage-title">You’re verified!</h2>
                <p className="stage-text">Your seller account is ready. Add your first product below.</p>
              </div>
            </div>
            <AddProductPage />
          </section>
        )}
      </div>
    </div>
  );
};

export default StartSellingPage;
