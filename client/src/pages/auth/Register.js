import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { EyeIcon, EyeSlashIcon, BeakerIcon, SparklesIcon, HeartIcon, UserGroupIcon } from '@heroicons/react/24/outline';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const Register = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'donor',
    phone: '',
    dateOfBirth: '',
    bloodType: '',
    address: {
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: ''
    }
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const { register } = useAuth();
  const navigate = useNavigate();

  const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    // Basic validation
    if (!formData.firstName.trim()) {
      newErrors.firstName = 'First name is required';
    }

    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    }

    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.password)) {
      newErrors.password = 'Password must contain uppercase, lowercase, and number';
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (!formData.phone) {
      newErrors.phone = 'Phone number is required';
    }

    if (!formData.dateOfBirth) {
      newErrors.dateOfBirth = 'Date of birth is required';
    } else {
      const age = new Date().getFullYear() - new Date(formData.dateOfBirth).getFullYear();
      if (age < 1 || age > 100) {
        newErrors.dateOfBirth = 'Age must be between 1 and 100 years';
      }
    }

    if (formData.role === 'donor' && !formData.bloodType) {
      newErrors.bloodType = 'Blood type is required for donors';
    }

    // Address validation
    if (!formData.address.street) {
      newErrors['address.street'] = 'Street address is required';
    }

    if (!formData.address.city) {
      newErrors['address.city'] = 'City is required';
    }

    if (!formData.address.state) {
      newErrors['address.state'] = 'State is required';
    }

    if (!formData.address.zipCode) {
      newErrors['address.zipCode'] = 'ZIP code is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    
    try {
      const registrationData = {
        ...formData,
        bloodType: formData.role === 'donor' ? formData.bloodType : undefined
      };

      const result = await register(registrationData);
      if (result.success) {
        navigate('/dashboard');
      }
    } catch (error) {
      console.error('Registration error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden py-12">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900"></div>
      <div className="absolute inset-0 opacity-50">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.03'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
        }}></div>
      </div>
      
      <div className="relative z-10 max-w-4xl w-full px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <div className="relative mx-auto mb-8">
            <div className="w-20 h-20 bg-gradient-to-r from-pink-500 via-purple-500 to-violet-500 rounded-3xl flex items-center justify-center shadow-2xl">
              <BeakerIcon className="w-10 h-10 text-white" />
            </div>
            <div className="absolute -top-2 -right-2 w-8 h-8 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
              <SparklesIcon className="w-4 h-4 text-white" />
            </div>
          </div>
          
          <h2 className="text-4xl font-bold mb-2">
            <span className="bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
              Join LifeFlow
            </span>
          </h2>
          <p className="text-gray-300 text-lg">
            Create your account and start making a difference
          </p>
          <p className="mt-4 text-sm text-gray-400">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-semibold text-pink-400 hover:text-pink-300 transition-colors"
            >
              Sign in here
            </Link>
          </p>
        </div>

        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Role Selection */}
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-4">
                I want to register as:
              </label>
              <div className="grid grid-cols-2 gap-4">
                <label className="relative group">
                  <input
                    type="radio"
                    name="role"
                    value="donor"
                    checked={formData.role === 'donor'}
                    onChange={handleChange}
                    className="sr-only"
                  />
                  <div className={`p-6 border-2 rounded-2xl cursor-pointer transition-all duration-300 ${
                    formData.role === 'donor'
                      ? 'border-pink-500 bg-pink-500/10 shadow-lg'
                      : 'border-white/20 hover:border-white/40 bg-white/5'
                  }`}>
                    <div className="text-center">
                      <div className="flex justify-center mb-3">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                          formData.role === 'donor' 
                            ? 'bg-pink-500/20' 
                            : 'bg-white/10'
                        }`}>
                          <HeartIcon className="w-6 h-6 text-pink-400" />
                        </div>
                      </div>
                      <div className="text-lg font-semibold text-white">Donor</div>
                      <div className="text-sm text-gray-400">I want to donate blood</div>
                    </div>
                  </div>
                </label>
                
                <label className="relative group">
                  <input
                    type="radio"
                    name="role"
                    value="recipient"
                    checked={formData.role === 'recipient'}
                    onChange={handleChange}
                    className="sr-only"
                  />
                  <div className={`p-6 border-2 rounded-2xl cursor-pointer transition-all duration-300 ${
                    formData.role === 'recipient'
                      ? 'border-pink-500 bg-pink-500/10 shadow-lg'
                      : 'border-white/20 hover:border-white/40 bg-white/5'
                  }`}>
                    <div className="text-center">
                      <div className="flex justify-center mb-3">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                          formData.role === 'recipient' 
                            ? 'bg-pink-500/20' 
                            : 'bg-white/10'
                        }`}>
                          <UserGroupIcon className="w-6 h-6 text-pink-400" />
                        </div>
                      </div>
                      <div className="text-lg font-semibold text-white">Recipient</div>
                      <div className="text-sm text-gray-400">I need to request blood</div>
                    </div>
                  </div>
                </label>
              </div>
            </div>

            {/* Personal Information */}
            <div className="space-y-6">
              <h3 className="text-xl font-semibold text-white mb-4">Personal Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="firstName" className="block text-sm font-semibold text-gray-300 mb-2">
                    First Name
                  </label>
                  <input
                    type="text"
                    id="firstName"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    className={`input-field ${errors.firstName ? 'border-red-400 focus:ring-red-400' : ''}`}
                    placeholder="Enter first name"
                  />
                  {errors.firstName && <p className="mt-2 text-sm text-red-400">{errors.firstName}</p>}
                </div>

                <div>
                  <label htmlFor="lastName" className="block text-sm font-semibold text-gray-300 mb-2">
                    Last Name
                  </label>
                  <input
                    type="text"
                    id="lastName"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                    className={`input-field ${errors.lastName ? 'border-red-400 focus:ring-red-400' : ''}`}
                    placeholder="Enter last name"
                  />
                  {errors.lastName && <p className="mt-2 text-sm text-red-400">{errors.lastName}</p>}
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-semibold text-gray-300 mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className={`input-field ${errors.email ? 'border-red-400 focus:ring-red-400' : ''}`}
                    placeholder="Enter email address"
                  />
                  {errors.email && <p className="mt-2 text-sm text-red-400">{errors.email}</p>}
                </div>

                <div>
                  <label htmlFor="phone" className="block text-sm font-semibold text-gray-300 mb-2">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className={`input-field ${errors.phone ? 'border-red-400 focus:ring-red-400' : ''}`}
                    placeholder="Enter phone number"
                  />
                  {errors.phone && <p className="mt-2 text-sm text-red-400">{errors.phone}</p>}
                </div>

                <div>
                  <label htmlFor="dateOfBirth" className="block text-sm font-semibold text-gray-300 mb-2">
                    Date of Birth
                  </label>
                  <input
                    type="date"
                    id="dateOfBirth"
                    name="dateOfBirth"
                    value={formData.dateOfBirth}
                    onChange={handleChange}
                    className={`input-field ${errors.dateOfBirth ? 'border-red-400 focus:ring-red-400' : ''}`}
                  />
                  {errors.dateOfBirth && <p className="mt-2 text-sm text-red-400">{errors.dateOfBirth}</p>}
                </div>

                {formData.role === 'donor' && (
                  <div>
                    <label htmlFor="bloodType" className="block text-sm font-semibold text-gray-300 mb-2">
                      Blood Type
                    </label>
                    <select
                      id="bloodType"
                      name="bloodType"
                      value={formData.bloodType}
                      onChange={handleChange}
                      className={`input-field ${errors.bloodType ? 'border-red-400 focus:ring-red-400' : ''}`}
                    >
                      <option value="">Select Blood Type</option>
                      {bloodTypes.map(type => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                    {errors.bloodType && <p className="mt-2 text-sm text-red-400">{errors.bloodType}</p>}
                  </div>
                )}
              </div>
            </div>

            {/* Address Information */}
            <div className="space-y-6">
              <h3 className="text-xl font-semibold text-white mb-4">Address Information</h3>
              <div className="space-y-4">
                <div>
                  <label htmlFor="street" className="block text-sm font-semibold text-gray-300 mb-2">
                    Street Address
                  </label>
                  <input
                    type="text"
                    id="street"
                    name="address.street"
                    value={formData.address.street}
                    onChange={handleChange}
                    className={`input-field ${errors['address.street'] ? 'border-red-400 focus:ring-red-400' : ''}`}
                    placeholder="Enter street address"
                  />
                  {errors['address.street'] && <p className="mt-2 text-sm text-red-400">{errors['address.street']}</p>}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label htmlFor="city" className="block text-sm font-semibold text-gray-300 mb-2">
                      City
                    </label>
                    <input
                      type="text"
                      id="city"
                      name="address.city"
                      value={formData.address.city}
                      onChange={handleChange}
                      className={`input-field ${errors['address.city'] ? 'border-red-400 focus:ring-red-400' : ''}`}
                      placeholder="Enter city"
                    />
                    {errors['address.city'] && <p className="mt-2 text-sm text-red-400">{errors['address.city']}</p>}
                  </div>

                  <div>
                    <label htmlFor="state" className="block text-sm font-semibold text-gray-300 mb-2">
                      State
                    </label>
                    <input
                      type="text"
                      id="state"
                      name="address.state"
                      value={formData.address.state}
                      onChange={handleChange}
                      className={`input-field ${errors['address.state'] ? 'border-red-400 focus:ring-red-400' : ''}`}
                      placeholder="Enter state"
                    />
                    {errors['address.state'] && <p className="mt-2 text-sm text-red-400">{errors['address.state']}</p>}
                  </div>

                  <div>
                    <label htmlFor="zipCode" className="block text-sm font-semibold text-gray-300 mb-2">
                      ZIP Code
                    </label>
                    <input
                      type="text"
                      id="zipCode"
                      name="address.zipCode"
                      value={formData.address.zipCode}
                      onChange={handleChange}
                      className={`input-field ${errors['address.zipCode'] ? 'border-red-400 focus:ring-red-400' : ''}`}
                      placeholder="Enter ZIP code"
                    />
                    {errors['address.zipCode'] && <p className="mt-2 text-sm text-red-400">{errors['address.zipCode']}</p>}
                  </div>
                </div>
              </div>
            </div>

            {/* Password */}
            <div className="space-y-6">
              <h3 className="text-xl font-semibold text-white mb-4">Security</h3>
              <div className="space-y-4">
                <div>
                  <label htmlFor="password" className="block text-sm font-semibold text-gray-300 mb-2">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      id="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      className={`input-field pr-12 ${errors.password ? 'border-red-400 focus:ring-red-400' : ''}`}
                      placeholder="Enter password"
                    />
                    <button
                      type="button"
                      className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-gray-300 transition-colors"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <EyeSlashIcon className="h-5 w-5" />
                      ) : (
                        <EyeIcon className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                  {errors.password && <p className="mt-2 text-sm text-red-400">{errors.password}</p>}
                </div>

                <div>
                  <label htmlFor="confirmPassword" className="block text-sm font-semibold text-gray-300 mb-2">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      id="confirmPassword"
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      className={`input-field pr-12 ${errors.confirmPassword ? 'border-red-400 focus:ring-red-400' : ''}`}
                      placeholder="Confirm password"
                    />
                    <button
                      type="button"
                      className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-gray-300 transition-colors"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    >
                      {showConfirmPassword ? (
                        <EyeSlashIcon className="h-5 w-5" />
                      ) : (
                        <EyeIcon className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                  {errors.confirmPassword && <p className="mt-2 text-sm text-red-400">{errors.confirmPassword}</p>}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-6">
              <Link
                to="/"
                className="font-semibold text-pink-400 hover:text-pink-300 transition-colors"
              >
                ← Back to Home
              </Link>
              
              <button
                type="submit"
                disabled={loading}
                className="group relative inline-flex items-center justify-center px-8 py-4 text-lg font-semibold bg-gradient-to-r from-pink-500 to-violet-500 text-white rounded-2xl shadow-2xl hover:shadow-pink-500/25 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                {loading ? (
                  <LoadingSpinner size="sm" />
                ) : (
                  <span>Create Account</span>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Register; 