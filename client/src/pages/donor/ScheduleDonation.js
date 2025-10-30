import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import axios from 'axios';
import toast from 'react-hot-toast';
import { CalendarIcon, ClockIcon, MapPinIcon, CheckCircleIcon } from '@heroicons/react/24/outline';

const ScheduleDonation = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [scheduledDonationId, setScheduledDonationId] = useState(null);
  const [formData, setFormData] = useState({
    bloodType: user?.bloodType || '',
    scheduledDate: '',
    scheduledTime: '',
    location: {
      name: '',
      address: {
        street: '',
        city: '',
        state: '',
        zipCode: ''
      }
    },
    notes: ''
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name.includes('address.')) {
      const field = name.split('address.')[1];
      setFormData(prev => ({
        ...prev,
        location: {
          ...prev.location,
          address: {
            ...prev.location.address,
            [field]: value
          }
        }
      }));
    } else if (name.includes('.')) {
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
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axios.post('/api/donor/schedule', formData);
      setScheduledDonationId(response.data.donation.id);
      toast.success('Donation scheduled successfully!');
      setCurrentStep(3);
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to schedule donation';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const renderStep1 = () => (
    <div className="bg-white shadow rounded-lg p-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-6">Schedule Your Donation</h2>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Blood Type *</label>
          <select
            name="bloodType"
            value={formData.bloodType}
            onChange={handleInputChange}
            className="w-full border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500"
            required
          >
            <option value="">Select Blood Type</option>
            <option value="A+">A+</option>
            <option value="A-">A-</option>
            <option value="B+">B+</option>
            <option value="B-">B-</option>
            <option value="AB+">AB+</option>
            <option value="AB-">AB-</option>
            <option value="O+">O+</option>
            <option value="O-">O-</option>
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <CalendarIcon className="h-4 w-4 inline mr-1" />
              Date *
            </label>
            <input
              type="date"
              name="scheduledDate"
              value={formData.scheduledDate}
              onChange={handleInputChange}
              min={new Date().toISOString().split('T')[0]}
              className="w-full border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <ClockIcon className="h-4 w-4 inline mr-1" />
              Time *
            </label>
            <input
              type="time"
              name="scheduledTime"
              value={formData.scheduledTime}
              onChange={handleInputChange}
              className="w-full border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <MapPinIcon className="h-4 w-4 inline mr-1" />
            Location Name *
          </label>
          <input
            type="text"
            name="location.name"
            value={formData.location.name}
            onChange={handleInputChange}
            placeholder="e.g., Red Cross Blood Center"
            className="w-full border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500"
            required
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Street Address *</label>
            <input
              type="text"
              name="address.street"
              value={formData.location.address.street}
              onChange={handleInputChange}
              placeholder="123 Main St"
              className="w-full border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">City *</label>
            <input
              type="text"
              name="address.city"
              value={formData.location.address.city}
              onChange={handleInputChange}
              placeholder="New York"
              className="w-full border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">State *</label>
            <input
              type="text"
              name="address.state"
              value={formData.location.address.state}
              onChange={handleInputChange}
              placeholder="NY"
              className="w-full border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">ZIP Code *</label>
            <input
              type="text"
              name="address.zipCode"
              value={formData.location.address.zipCode}
              onChange={handleInputChange}
              placeholder="10001"
              className="w-full border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Additional Notes</label>
          <textarea
            name="notes"
            value={formData.notes}
            onChange={handleInputChange}
            rows={3}
            placeholder="Any special instructions or notes..."
            className="w-full border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50"
          >
            {loading ? 'Scheduling...' : 'Schedule Donation'}
          </button>
        </div>
      </form>
    </div>
  );

  const renderStep3 = () => (
    <div className="bg-white shadow rounded-lg p-6 text-center">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">Donation Scheduled Successfully!</h2>
      <p className="text-gray-600 mb-6">
        Your blood donation has been scheduled.
        Please arrive at the location 15 minutes before your scheduled time.
      </p>
      
      <div className="bg-gray-50 rounded-lg p-4 mb-6">
        <h3 className="font-medium text-gray-900 mb-2">Donation Details</h3>
        <div className="text-sm text-gray-600 space-y-1">
          <p><strong>Date:</strong> {new Date(formData.scheduledDate).toLocaleDateString()}</p>
          <p><strong>Time:</strong> {formData.scheduledTime}</p>
          <p><strong>Location:</strong> {formData.location.name}</p>
          <p><strong>Address:</strong> {formData.location.address.street}, {formData.location.address.city}, {formData.location.address.state} {formData.location.address.zipCode}</p>
        </div>
      </div>

      <div className="flex justify-center space-x-4">
        <button
          onClick={() => window.location.href = '/donor/dashboard'}
          className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Back to Dashboard
        </button>
        <button
          onClick={() => window.location.href = '/donor/history'}
          className="px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700"
        >
          View History
        </button>
      </div>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Schedule Donation</h1>
        <p className="mt-2 text-sm text-gray-600">
          Schedule your blood donation.
        </p>
      </div>

      {currentStep === 1 && renderStep1()}
      {currentStep === 3 && renderStep3()}
    </div>
  );
};

export default ScheduleDonation; 