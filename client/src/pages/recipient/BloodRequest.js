import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import axios from 'axios';
import toast from 'react-hot-toast';
import { CalendarIcon, ClockIcon, MapPinIcon, PhoneIcon, UserIcon } from '@heroicons/react/24/outline';

const BloodRequest = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    bloodType: '',
    units: 1,
    urgency: 'medium',
    requiredDate: '',
    hospital: {
      name: '',
      address: {
        street: '',
        city: '',
        state: '',
        zipCode: ''
      },
      phone: ''
    },
    reason: '',
    patientName: '',
    patientAge: '',
    contactPerson: {
      name: '',
      phone: '',
      relationship: ''
    }
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    if (name.includes('hospital.')) {
      const field = name.split('hospital.')[1];
      if (field.includes('address.')) {
        const addressField = field.split('address.')[1];
        setFormData(prev => ({
          ...prev,
          hospital: {
            ...prev.hospital,
            address: {
              ...prev.hospital.address,
              [addressField]: value
            }
          }
        }));
      } else {
        setFormData(prev => ({
          ...prev,
          hospital: {
            ...prev.hospital,
            [field]: value
          }
        }));
      }
    } else if (name.includes('contactPerson.')) {
      const field = name.split('contactPerson.')[1];
      setFormData(prev => ({
        ...prev,
        contactPerson: {
          ...prev.contactPerson,
          [field]: value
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
      const response = await axios.post('/api/recipient/request', formData);
      toast.success('Blood request submitted successfully!');
      
      // Reset form
      setFormData({
        bloodType: '',
        units: 1,
        urgency: 'medium',
        requiredDate: '',
        hospital: {
          name: '',
          address: {
            street: '',
            city: '',
            state: '',
            zipCode: ''
          },
          phone: ''
        },
        reason: '',
        patientName: '',
        patientAge: '',
        contactPerson: {
          name: '',
          phone: '',
          relationship: ''
        }
      });
    } catch (error) {
      console.error('Blood request error:', error.response?.data);
      
      if (error.response?.data?.errors && Array.isArray(error.response.data.errors)) {
        // Handle validation errors
        const errorMessages = error.response.data.errors.map(err => err.message).join(', ');
        toast.error(`Validation failed: ${errorMessages}`);
      } else {
        const message = error.response?.data?.message || 'Failed to submit blood request';
        toast.error(message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Request Blood</h1>
        <p className="mt-2 text-sm text-gray-600">
          Submit a blood request for a patient in need
        </p>
      </div>

      <div className="bg-white shadow rounded-lg p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Blood Type and Units */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Units Required *</label>
              <select
                name="units"
                value={formData.units}
                onChange={handleInputChange}
                className="w-full border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500"
                required
              >
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(unit => (
                  <option key={unit} value={unit}>{unit} {unit === 1 ? 'Unit' : 'Units'}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Urgency and Required Date */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Urgency Level *</label>
              <select
                name="urgency"
                value={formData.urgency}
                onChange={handleInputChange}
                className="w-full border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500"
                required
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="emergency">Emergency</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <CalendarIcon className="h-4 w-4 inline mr-1" />
                Required Date *</label>
              <input
                type="date"
                name="requiredDate"
                value={formData.requiredDate}
                onChange={handleInputChange}
                min={new Date().toISOString().split('T')[0]}
                className="w-full border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500"
                required
              />
            </div>
          </div>

          {/* Patient Information */}
          <div className="border-t pt-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Patient Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <UserIcon className="h-4 w-4 inline mr-1" />
                  Patient Name *</label>
                <input
                  type="text"
                  name="patientName"
                  value={formData.patientName}
                  onChange={handleInputChange}
                  placeholder="Enter patient's full name"
                  className="w-full border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Patient Age *</label>
                <input
                  type="number"
                  name="patientAge"
                  value={formData.patientAge}
                  onChange={handleInputChange}
                  placeholder="Age in years"
                  min="0"
                  max="120"
                  className="w-full border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500"
                  required
                />
              </div>
            </div>
          </div>

          {/* Hospital Information */}
          <div className="border-t pt-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Hospital Information</h3>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <MapPinIcon className="h-4 w-4 inline mr-1" />
                Hospital Name *</label>
              <input
                type="text"
                name="hospital.name"
                value={formData.hospital.name}
                onChange={handleInputChange}
                placeholder="Enter hospital name"
                className="w-full border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500"
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Street Address *</label>
                <input
                  type="text"
                  name="hospital.address.street"
                  value={formData.hospital.address.street}
                  onChange={handleInputChange}
                  placeholder="123 Hospital St"
                  className="w-full border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">City *</label>
                <input
                  type="text"
                  name="hospital.address.city"
                  value={formData.hospital.address.city}
                  onChange={handleInputChange}
                  placeholder="City"
                  className="w-full border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">State *</label>
                <input
                  type="text"
                  name="hospital.address.state"
                  value={formData.hospital.address.state}
                  onChange={handleInputChange}
                  placeholder="State"
                  className="w-full border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500"
                  required
                />
              </div>
                             <div>
                                   <label className="block text-sm font-medium text-gray-700 mb-2">ZIP Code *</label>
                  <input
                    type="text"
                    name="hospital.address.zipCode"
                    value={formData.hospital.address.zipCode}
                    onChange={handleInputChange}
                    placeholder="123456"
                    maxLength="6"
                    pattern="[0-9]{6}"
                    className="w-full border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500"
                    required
                  />
                  <p className="mt-1 text-sm text-gray-500">Format: 6 digits (e.g., 123456)</p>
               </div>
            </div>

                         <div className="mt-4">
                               <label className="block text-sm font-medium text-gray-700 mb-2">
                  <PhoneIcon className="h-4 w-4 inline mr-1" />
                  Hospital Phone *</label>
                <input
                  type="tel"
                  name="hospital.phone"
                  value={formData.hospital.phone}
                  onChange={handleInputChange}
                  placeholder="1234567890"
                  maxLength="10"
                  pattern="[0-9]{10}"
                  className="w-full border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500"
                  required
                />
                <p className="mt-1 text-sm text-gray-500">Format: 10 digits (e.g., 1234567890)</p>
             </div>
          </div>

          {/* Contact Person Information */}
          <div className="border-t pt-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Contact Person (Optional)</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Contact Name</label>
                <input
                  type="text"
                  name="contactPerson.name"
                  value={formData.contactPerson.name}
                  onChange={handleInputChange}
                  placeholder="Contact person name"
                  className="w-full border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500"
                />
              </div>
                             <div>
                                   <label className="block text-sm font-medium text-gray-700 mb-2">Contact Phone</label>
                  <input
                    type="tel"
                    name="contactPerson.phone"
                    value={formData.contactPerson.phone}
                    onChange={handleInputChange}
                    placeholder="1234567890"
                    maxLength="10"
                    pattern="[0-9]{10}"
                    className="w-full border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500"
                  />
               </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Relationship</label>
                <input
                  type="text"
                  name="contactPerson.relationship"
                  value={formData.contactPerson.relationship}
                  onChange={handleInputChange}
                  placeholder="e.g., Spouse, Parent"
                  className="w-full border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500"
                />
              </div>
            </div>
          </div>

          {/* Reason for Request */}
          <div className="border-t pt-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">Reason for Blood Request *</label>
            <textarea
              name="reason"
              value={formData.reason}
              onChange={handleInputChange}
              rows={4}
              placeholder="Please provide a detailed reason for the blood request (surgery, accident, medical condition, etc.)"
              className="w-full border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500"
              required
            />
            <p className="mt-1 text-sm text-gray-500">Minimum 10 characters, maximum 500 characters</p>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end pt-6">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50"
            >
              {loading ? 'Submitting Request...' : 'Submit Blood Request'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BloodRequest; 