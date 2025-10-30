import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { 
  HeartIcon, 
  CalendarIcon, 
  ClockIcon, 
  CheckCircleIcon,
  ExclamationTriangleIcon,
  ChartBarIcon,
  UserIcon,
  BeakerIcon,
  BellIcon,
  MapPinIcon,
  UserGroupIcon,
  DocumentTextIcon,
  PhoneIcon,
  BuildingOfficeIcon
} from '@heroicons/react/24/outline';

const RecipientDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');

  // Dummy data for recipient dashboard
  const recipientStats = {
    totalRequests: 8,
    approvedRequests: 6,
    pendingRequests: 2,
    bloodType: 'A+',
    totalUnitsReceived: 12,
    lastRequest: '2025-01-20',
    emergencyContacts: 3
  };

  const recentRequests = [
    {
      id: 1,
      date: '2025-01-20',
      bloodType: 'A+',
      units: 2,
      urgency: 'high',
      status: 'approved',
      hospital: 'City General Hospital',
      patientName: 'John Smith',
      reason: 'Surgery',
      expectedDelivery: '2025-01-22'
    },
    {
      id: 2,
      date: '2025-01-15',
      bloodType: 'A+',
      units: 1,
      urgency: 'medium',
      status: 'completed',
      hospital: 'Memorial Medical Center',
      patientName: 'Sarah Johnson',
      reason: 'Anemia Treatment',
      deliveredDate: '2025-01-17'
    },
    {
      id: 3,
      date: '2025-01-10',
      bloodType: 'A+',
      units: 3,
      urgency: 'emergency',
      status: 'completed',
      hospital: 'Emergency Trauma Center',
      patientName: 'Mike Davis',
      reason: 'Accident',
      deliveredDate: '2025-01-10'
    }
  ];

  const pendingRequests = [
    {
      id: 4,
      date: '2025-01-25',
      bloodType: 'A+',
      units: 1,
      urgency: 'medium',
      status: 'pending',
      hospital: 'Community Hospital',
      patientName: 'Lisa Wilson',
      reason: 'Regular Treatment',
      estimatedDelivery: '2025-01-27'
    },
    {
      id: 5,
      date: '2025-01-28',
      bloodType: 'A+',
      units: 2,
      urgency: 'high',
      status: 'processing',
      hospital: 'Regional Medical Center',
      patientName: 'Robert Brown',
      reason: 'Scheduled Surgery',
      estimatedDelivery: '2025-01-30'
    }
  ];

  const emergencyContacts = [
    {
      id: 1,
      name: 'Dr. Emily Chen',
      role: 'Primary Physician',
      phone: '+1 (555) 123-4567',
      hospital: 'City General Hospital',
      department: 'Hematology'
    },
    {
      id: 2,
      name: 'Dr. Michael Rodriguez',
      role: 'Emergency Contact',
      phone: '+1 (555) 234-5678',
      hospital: 'Emergency Trauma Center',
      department: 'Emergency Medicine'
    },
    {
      id: 3,
      name: 'Nurse Sarah Thompson',
      role: 'Care Coordinator',
      phone: '+1 (555) 345-6789',
      hospital: 'Memorial Medical Center',
      department: 'Patient Care'
    }
  ];

  const notifications = [
    {
      id: 1,
      type: 'request',
      message: 'Your blood request for 2 units of A+ has been approved',
      time: '1 hour ago',
      read: false
    },
    {
      id: 2,
      type: 'delivery',
      message: 'Blood units will be delivered to City General Hospital on Jan 22',
      time: '3 hours ago',
      read: false
    },
    {
      id: 3,
      type: 'reminder',
      message: 'Please confirm your upcoming appointment on Jan 30',
      time: '1 day ago',
      read: true
    },
    {
      id: 4,
      type: 'update',
      message: 'Your request status has been updated to "Processing"',
      time: '2 days ago',
      read: true
    }
  ];

  const bloodInventory = [
    { type: 'A+', available: 45, critical: false },
    { type: 'A-', available: 12, critical: true },
    { type: 'B+', available: 38, critical: false },
    { type: 'B-', available: 8, critical: true },
    { type: 'AB+', available: 15, critical: false },
    { type: 'AB-', available: 5, critical: true },
    { type: 'O+', available: 62, critical: false },
    { type: 'O-', available: 18, critical: false }
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'text-green-400 bg-green-500/20 border-green-500/30';
      case 'approved':
        return 'text-blue-400 bg-blue-500/20 border-blue-500/30';
      case 'pending':
        return 'text-yellow-400 bg-yellow-500/20 border-yellow-500/30';
      case 'processing':
        return 'text-purple-400 bg-purple-500/20 border-purple-500/30';
      case 'rejected':
        return 'text-red-400 bg-red-500/20 border-red-500/30';
      default:
        return 'text-gray-400 bg-gray-500/20 border-gray-500/30';
    }
  };

  const getUrgencyColor = (urgency) => {
    switch (urgency) {
      case 'emergency':
        return 'text-red-400 bg-red-500/20 border-red-500/30';
      case 'high':
        return 'text-orange-400 bg-orange-500/20 border-orange-500/30';
      case 'medium':
        return 'text-yellow-400 bg-yellow-500/20 border-yellow-500/30';
      case 'low':
        return 'text-green-400 bg-green-500/20 border-green-500/30';
      default:
        return 'text-gray-400 bg-gray-500/20 border-gray-500/30';
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'request':
        return <DocumentTextIcon className="w-5 h-5 text-blue-400" />;
      case 'delivery':
        return <TruckIcon className="w-5 h-5 text-green-400" />;
      case 'reminder':
        return <BellIcon className="w-5 h-5 text-yellow-400" />;
      case 'update':
        return <InformationCircleIcon className="w-5 h-5 text-purple-400" />;
      default:
        return <BellIcon className="w-5 h-5 text-gray-400" />;
    }
  };

  // Temporary icons for notifications
  const TruckIcon = ({ className }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM21 17a2 2 0 11-4 0 2 2 0 014 0zM21 9l-3-3m0 0l-3 3m3-3v12" />
    </svg>
  );

  const InformationCircleIcon = ({ className }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">
              Welcome, {user?.firstName}!
            </h1>
            <p className="text-gray-300 text-lg">
              Managing your blood requests and medical care
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="relative">
              <BellIcon className="w-6 h-6 text-gray-300" />
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></span>
            </div>
            <div className="flex items-center space-x-2 bg-white/10 backdrop-blur-sm rounded-xl px-4 py-2">
              <UserGroupIcon className="w-5 h-5 text-blue-400" />
              <span className="text-white font-semibold">Recipient</span>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Total Requests</p>
              <p className="text-3xl font-bold text-white">{recipientStats.totalRequests}</p>
            </div>
            <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
              <DocumentTextIcon className="w-6 h-6 text-blue-400" />
            </div>
          </div>
        </div>

        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Approved</p>
              <p className="text-3xl font-bold text-white">{recipientStats.approvedRequests}</p>
            </div>
            <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center">
              <CheckCircleIcon className="w-6 h-6 text-green-400" />
            </div>
          </div>
        </div>

        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Units Received</p>
              <p className="text-3xl font-bold text-white">{recipientStats.totalUnitsReceived}</p>
            </div>
            <div className="w-12 h-12 bg-red-500/20 rounded-xl flex items-center justify-center">
              <BeakerIcon className="w-6 h-6 text-red-400" />
            </div>
          </div>
        </div>

        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Blood Type</p>
              <p className="text-3xl font-bold text-white">{recipientStats.bloodType}</p>
            </div>
            <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center">
              <HeartIcon className="w-6 h-6 text-purple-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-8">
          {/* Recent Requests */}
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-white">Recent Requests</h2>
              <Link to="/recipient/history" className="text-blue-400 hover:text-blue-300 text-sm font-medium">
                View All
              </Link>
            </div>
            <div className="space-y-4">
              {recentRequests.map((request) => (
                <div key={request.id} className="flex items-center justify-between p-4 bg-white/5 rounded-xl">
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
                      <DocumentTextIcon className="w-5 h-5 text-blue-400" />
                    </div>
                    <div>
                      <p className="text-white font-medium">{request.hospital}</p>
                      <p className="text-gray-400 text-sm">{request.patientName} • {request.reason}</p>
                      <p className="text-gray-400 text-sm">{request.date}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center space-x-2 mb-2">
                      <span className={`status-badge ${getStatusColor(request.status)}`}>
                        {request.status}
                      </span>
                      <span className={`status-badge ${getUrgencyColor(request.urgency)}`}>
                        {request.urgency}
                      </span>
                    </div>
                    <p className="text-gray-400 text-sm">{request.units} units {request.bloodType}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Pending Requests */}
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-white">Pending Requests</h2>
              <Link to="/recipient/request" className="text-blue-400 hover:text-blue-300 text-sm font-medium">
                New Request
              </Link>
            </div>
            <div className="space-y-4">
              {pendingRequests.map((request) => (
                <div key={request.id} className="flex items-center justify-between p-4 bg-white/5 rounded-xl">
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-yellow-500/20 rounded-lg flex items-center justify-center">
                      <ClockIcon className="w-5 h-5 text-yellow-400" />
                    </div>
                    <div>
                      <p className="text-white font-medium">{request.hospital}</p>
                      <p className="text-gray-400 text-sm">{request.patientName} • {request.reason}</p>
                      <p className="text-gray-400 text-sm">Est. Delivery: {request.estimatedDelivery}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center space-x-2 mb-2">
                      <span className={`status-badge ${getStatusColor(request.status)}`}>
                        {request.status}
                      </span>
                      <span className={`status-badge ${getUrgencyColor(request.urgency)}`}>
                        {request.urgency}
                      </span>
                    </div>
                    <p className="text-gray-400 text-sm">{request.units} units {request.bloodType}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-8">
          {/* Blood Inventory Status */}
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
            <h2 className="text-xl font-semibold text-white mb-4">Blood Inventory</h2>
            <div className="space-y-3">
              {bloodInventory.map((blood) => (
                <div key={blood.type} className="flex items-center justify-between p-3 bg-white/5 rounded-xl">
                  <div className="flex items-center space-x-3">
                    <div className={`w-3 h-3 rounded-full ${blood.critical ? 'bg-red-500' : 'bg-green-500'}`}></div>
                    <span className="text-white font-medium">{blood.type}</span>
                  </div>
                  <span className={`text-sm font-medium ${blood.critical ? 'text-red-400' : 'text-green-400'}`}>
                    {blood.available} units
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Emergency Contacts */}
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
            <h2 className="text-xl font-semibold text-white mb-4">Emergency Contacts</h2>
            <div className="space-y-4">
              {emergencyContacts.map((contact) => (
                <div key={contact.id} className="p-3 bg-white/5 rounded-xl">
                  <div className="flex items-start space-x-3">
                    <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center">
                      <UserIcon className="w-5 h-5 text-green-400" />
                    </div>
                    <div className="flex-1">
                      <p className="text-white font-medium text-sm">{contact.name}</p>
                      <p className="text-gray-400 text-xs">{contact.role}</p>
                      <p className="text-gray-400 text-xs">{contact.hospital}</p>
                      <div className="flex items-center space-x-2 mt-2">
                        <PhoneIcon className="w-3 h-3 text-gray-400" />
                        <span className="text-gray-400 text-xs">{contact.phone}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Notifications */}
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
            <h2 className="text-xl font-semibold text-white mb-4">Notifications</h2>
            <div className="space-y-3">
              {notifications.map((notification) => (
                <div key={notification.id} className={`p-3 rounded-xl ${notification.read ? 'bg-white/5' : 'bg-blue-500/10 border border-blue-500/20'}`}>
                  <div className="flex items-start space-x-3">
                    {getNotificationIcon(notification.type)}
                    <div className="flex-1">
                      <p className="text-white text-sm">{notification.message}</p>
                      <p className="text-gray-400 text-xs mt-1">{notification.time}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mt-8 bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
        <h2 className="text-xl font-semibold text-white mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Link
            to="/recipient/request"
            className="flex items-center space-x-3 p-4 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 border border-blue-500/30 rounded-xl hover:bg-gradient-to-r hover:from-blue-500/30 hover:to-cyan-500/30 transition-all duration-300"
          >
            <DocumentTextIcon className="w-6 h-6 text-blue-400" />
            <span className="text-white font-medium">New Request</span>
          </Link>
          <Link
            to="/recipient/history"
            className="flex items-center space-x-3 p-4 bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-500/30 rounded-xl hover:bg-gradient-to-r hover:from-green-500/30 hover:to-emerald-500/30 transition-all duration-300"
          >
            <ChartBarIcon className="w-6 h-6 text-green-400" />
            <span className="text-white font-medium">View History</span>
          </Link>
          <Link
            to="/recipient/profile"
            className="flex items-center space-x-3 p-4 bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/30 rounded-xl hover:bg-gradient-to-r hover:from-purple-500/30 hover:to-pink-500/30 transition-all duration-300"
          >
            <UserIcon className="w-6 h-6 text-purple-400" />
            <span className="text-white font-medium">Update Profile</span>
          </Link>
          <div className="flex items-center space-x-3 p-4 bg-gradient-to-r from-orange-500/20 to-red-500/20 border border-orange-500/30 rounded-xl">
            <PhoneIcon className="w-6 h-6 text-orange-400" />
            <span className="text-white font-medium">Emergency</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecipientDashboard; 