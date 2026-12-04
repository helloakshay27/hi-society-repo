
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Loader2, User, Paperclip, Clock, FileText } from 'lucide-react';
import { toast } from 'sonner';
import { staffService, SocietyStaffDetails, StaffFormData, StaffFiltersResponse } from '@/services/staffService';
import { TextField, FormControl, InputLabel, Select as MuiSelect, MenuItem, FormHelperText } from '@mui/material';

// Field styles for Material-UI components
const fieldStyles = {
  height: '45px',
  backgroundColor: '#fff',
  borderRadius: '4px',
  '& .MuiOutlinedInput-root': {
    height: '45px',
    '& fieldset': {
      borderColor: '#ddd',
    },
    '&:hover fieldset': {
      borderColor: '#C72030',
    },
    '&.Mui-focused fieldset': {
      borderColor: '#C72030',
    },
  },
  '& .MuiInputLabel-root': {
    '&.Mui-focused': {
      color: '#C72030',
    },
    '& .MuiInputLabel-asterisk': {
      color: '#C72030 !important',
    },
  },
  '& .MuiFormLabel-asterisk': {
    color: '#C72030 !important',
  },
};

interface ScheduleDay {
  day: string;
  enabled: boolean;
  startHour: string;
  startMinute: string;
  endHour: string;
  endMinute: string;
}

interface ScheduleDataEntry {
  checked: boolean;
  startTime: string;
  startMinute: string;
  endTime: string;
  endMinute: string;
}

interface ScheduleData {
  [key: string]: ScheduleDataEntry;
}

export const EditStaffPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  // API state management
  const [staff, setStaff] = useState<SocietyStaffDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Staff filters state (from /crm/admin/staff_filters.json)
  const [staffFilters, setStaffFilters] = useState<StaffFiltersResponse | null>(null);
  const [loadingFilters, setLoadingFilters] = useState(true);

  // Load staff data from API
  useEffect(() => {
    const loadStaffData = async () => {
      if (!id) {
        setError('No staff ID provided');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const staffDetails = await staffService.getStaffDetails(id);
        setStaff(staffDetails);
      } catch (err) {
        console.error('Error loading staff details:', err);
        setError('Failed to load staff details');
      } finally {
        setLoading(false);
      }
    };

    loadStaffData();
  }, [id]);

  // Fetch staff filters on component mount
  useEffect(() => {
    const fetchFilters = async () => {
      try {
        setLoadingFilters(true);
        const filters = await staffService.getStaffFilters();
        setStaffFilters(filters);
      } catch (error) {
        console.error('Failed to fetch staff filters:', error);
        toast.error('Failed to load dropdown options');
      } finally {
        setLoadingFilters(false);
      }
    };

    fetchFilters();
  }, []);

  const [staffTypeError, setStaffTypeError] = useState('');

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    mobile: '',
    staffType: '',
    workType: '',
    associateFunctionId: '',
    staffId: '',
    vendorName: '',
    validFrom: '',
    validTill: '',
    active: '',
    notes: '',
    companyName: ''
  });

  // Update form data when staff data and filters are loaded
  useEffect(() => {
    if (staff && staffFilters) {
      const nameParts = staff.full_name.split(' ');
      
      // Map staff_type from API to dropdown value
      // API returns staff_type as a label string like "Society", "Personal", "Shared"
      let staffTypeValue = '';
      if (staff.staff_type) {
        const matchingStaffType = staffFilters.staff_types?.find(
          st => st.label.toLowerCase() === staff.staff_type?.toLowerCase() ||
                String(st.value).toLowerCase() === staff.staff_type?.toLowerCase()
        );
        staffTypeValue = matchingStaffType ? String(matchingStaffType.value) : staff.staff_type || '';
      }

      // Map work type from API to dropdown value
      // API returns work_type as a label string like "House Keeping", not the numeric ID
      // So we match by label first, then fall back to type_id if available
      let workTypeValue = '';
      if (staff.work_type_name) {
        const matchingWorkType = staffFilters.work_types?.find(
          wt => wt.label.toLowerCase() === staff.work_type_name?.toLowerCase()
        );
        workTypeValue = matchingWorkType ? String(matchingWorkType.value) : '';
      }
      // Fallback: if we have a numeric type_id and didn't find by name
      if (!workTypeValue && staff.type_id && staff.type_id !== 0) {
        const matchingWorkType = staffFilters.work_types?.find(
          wt => wt.value === staff.type_id
        );
        workTypeValue = matchingWorkType ? String(matchingWorkType.value) : String(staff.type_id);
      }
      
      // Map status from API response to dropdown value
      // API returns status as { value: 1, label: "Approved" }
      let statusValue = '';
      if (staff.status_text) {
        const matchingStatus = staffFilters.statuses?.find(
          s => s.label.toLowerCase() === staff.status_text?.toLowerCase()
        );
        statusValue = matchingStatus ? String(matchingStatus.value) : '';
      }
      // Fallback: use raw status value if available
      if (!statusValue && staff.status !== undefined && staff.status !== '') {
        statusValue = String(staff.status);
      }
      
      setFormData({
        firstName: nameParts[0] || '',
        lastName: nameParts.slice(1).join(' ') || '',
        email: staff.email || '',
        password: '', // Don't populate password for security
        mobile: staff.mobile || '',
        staffType: staffTypeValue,
        workType: workTypeValue,
        associateFunctionId: staff.associate_function_id ? String(staff.associate_function_id) : '',
        staffId: staff.soc_staff_id || '',
        vendorName: staff.vendor_name || '',
        validFrom: staff.valid_from || '',
        validTill: staff.expiry || '',
        active: statusValue,
        notes: staff.notes || '',
        companyName: staff.vendor_name || ''
      });

      // Populate schedule from helpdesk_operations
      if (staff.helpdesk_operations && staff.helpdesk_operations.length > 0) {
        const dayOrder = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
        const updatedSchedule = dayOrder.map(dayName => {
          const op = staff.helpdesk_operations.find(
            o => o.day?.toLowerCase() === dayName.toLowerCase()
          );
          if (op && op.is_open) {
            return {
              day: dayName,
              enabled: true,
              startHour: String(op.start_hour ?? 0).padStart(2, '0'),
              startMinute: String(op.start_min ?? 0).padStart(2, '0'),
              endHour: String(op.end_hour ?? 0).padStart(2, '0'),
              endMinute: String(op.end_min ?? 0).padStart(2, '0'),
            };
          }
          return {
            day: dayName,
            enabled: false,
            startHour: '00',
            startMinute: '00',
            endHour: '00',
            endMinute: '00',
          };
        });
        setSchedule(updatedSchedule);
      }
    }
  }, [staff, staffFilters]);

  const [schedule, setSchedule] = useState<ScheduleDay[]>([
    { day: 'Monday', enabled: false, startHour: '00', startMinute: '00', endHour: '00', endMinute: '00' },
    { day: 'Tuesday', enabled: true, startHour: '13', startMinute: '00', endHour: '15', endMinute: '00' },
    { day: 'Wednesday', enabled: false, startHour: '00', startMinute: '00', endHour: '00', endMinute: '00' },
    { day: 'Thursday', enabled: false, startHour: '00', startMinute: '00', endHour: '00', endMinute: '00' },
    { day: 'Friday', enabled: false, startHour: '00', startMinute: '00', endHour: '00', endMinute: '00' },
    { day: 'Saturday', enabled: false, startHour: '00', startMinute: '00', endHour: '00', endMinute: '00' },
    { day: 'Sunday', enabled: false, startHour: '00', startMinute: '00', endHour: '00', endMinute: '00' }
  ]);

  const [attachments, setAttachments] = useState({
    profilePicture: null as File | null,
  });
  const [documents, setDocuments] = useState<File[]>([]);

  // Loading state
  if (loading) {
    return (
      <div className="p-6 bg-[#f6f4ee] min-h-screen">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
            <p>Loading staff details...</p>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !staff) {
    return (
      <div className="p-6 bg-[#f6f4ee] min-h-screen">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-4 text-red-600">
            {error || 'Staff Not Found'}
          </h2>
          <p className="text-gray-600 mb-4">
            {error || 'The requested staff member could not be found.'}
          </p>
          <Button onClick={() => navigate('/smartsecure/staff-all')}>
            Back to Staff List
          </Button>
        </div>
      </div>
    );
  }

  const handleBack = () => {
    navigate('/smartsecure/staff-all');
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleScheduleChange = (dayIndex: number, field: keyof ScheduleDay, value: string | boolean) => {
    setSchedule(prev => prev.map((day, index) => 
      index === dayIndex ? { ...day, [field]: value } : day
    ));
  };

  const handleFileUpload = (type: keyof typeof attachments, file: File | null) => {
    setAttachments(prev => ({
      ...prev,
      [type]: file
    }));
  };

  const handleDocumentsChange = (files: File[]) => {
    setDocuments(prev => [...prev, ...files]);
  };

  const handleSubmit = async () => {
    if (!id || !staff) {
      toast.error('Staff ID not available');
      return;
    }

    if (!formData.staffType) {
      setStaffTypeError('Staff Type is required');
      toast.error('Please select a staff type');
      return;
    }

    setSaving(true);
    try {
      // Convert schedule format to match staffService expectations
      const scheduleData: ScheduleData = {};
      schedule.forEach((day, index) => {
        const dayKey = day.day.toLowerCase();
        scheduleData[dayKey] = {
          checked: day.enabled,
          startTime: day.startHour,
          startMinute: day.startMinute,
          endTime: day.endHour,
          endMinute: day.endMinute
        };
      });

      const formDataToSubmit: StaffFormData = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        password: formData.password,
        mobile: formData.mobile,
        staffType: formData.staffType,
        workType: formData.workType,
        associateFunctionId: formData.associateFunctionId,
        staffId: formData.staffId,
        vendorName: formData.vendorName,
        validFrom: formData.validFrom,
        validTill: formData.validTill,
        active: formData.active,
        notes: formData.notes,
        companyName: formData.companyName
      };

      await staffService.updateStaff(id, formDataToSubmit, scheduleData, {
        profilePicture: attachments.profilePicture || undefined,
        documents: documents,
        capturedPhoto: undefined
      });
      
      // Navigate back to staff list after successful update
      navigate('/smartsecure/staff-all');
    } catch (error) {
      console.error('Error updating staff:', error);
      // Error is already handled in the service with toast
    } finally {
      setSaving(false);
    }
  };

  const generateHourOptions = () => {
    const hours = [];
    for (let i = 0; i < 24; i++) {
      hours.push(i.toString().padStart(2, '0'));
    }
    return hours;
  };

  const generateMinuteOptions = () => {
    const minutes = [];
    for (let i = 0; i < 60; i++) {
      minutes.push(i.toString().padStart(2, '0'));
    }
    return minutes;
  };

  return (
    <div className="p-6 bg-[#FDFDFB] min-h-screen">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center space-x-2 text-sm text-gray-600 mb-2">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex items-center justify-center w-8 h-8 rounded-md hover:bg-[#F7F6F2] transition-colors mr-2"
            aria-label="Go back"
          >
            <ArrowLeft className="w-4 h-4 text-gray-600" />
          </button>
          <span>Staff</span>
          <span>{">"}</span>
          <span className="text-gray-900 font-medium">Edit Staff</span>
        </div>
      </div>

      <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }} className="space-y-6">
        {/* Section 1: Staff Details */}
        <div className="bg-white rounded-2xl border border-[rgba(26,26,24,.09)] overflow-hidden">
          <div className="px-6 pt-[22px]">
            <h2 className="text-sm font-semibold leading-[1.4] text-[#1A1A18] flex items-center">
              <span
                className="w-8 h-8 rounded-full flex items-center justify-center mr-3"
                style={{ backgroundColor: '#F5F4F0' }}
              >
                <User size={14} color="#1A1A18" />
              </span>
              Staff Details
            </h2>
          </div>
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <TextField
                label="Company Name"
                placeholder="Enter Company Name"
                value={formData.companyName}
                onChange={(e) => handleInputChange('companyName', e.target.value)}
                fullWidth
                variant="outlined"
                slotProps={{
                  inputLabel: {
                    shrink: true,
                  },
                }}
                InputProps={{
                  sx: fieldStyles,
                }}
              />
              <TextField
                label="First Name"
                required
                value={formData.firstName}
                onChange={(e) => handleInputChange('firstName', e.target.value)}
                fullWidth
                variant="outlined"
                slotProps={{
                  inputLabel: {
                    shrink: true,
                  },
                }}
                InputProps={{
                  sx: fieldStyles,
                }}
              />
              
              <TextField
                label="Last Name"
                required
                value={formData.lastName}
                onChange={(e) => handleInputChange('lastName', e.target.value)}
                fullWidth
                variant="outlined"
                slotProps={{
                  inputLabel: {
                    shrink: true,
                  },
                }}
                InputProps={{
                  sx: fieldStyles,
                }}
              />
              
              <TextField
                label="Email"
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                fullWidth
                variant="outlined"
                slotProps={{
                  inputLabel: {
                    shrink: true,
                  },
                }}
                InputProps={{
                  sx: fieldStyles,
                }}
              />
              
              {/* <TextField
                label="Password"
                type="password"
                placeholder="Leave empty to keep current password"
                value={formData.password}
                onChange={(e) => handleInputChange('password', e.target.value)}
                fullWidth
                variant="outlined"
                slotProps={{
                  inputLabel: {
                    shrink: true,
                  },
                }}
                InputProps={{
                  sx: fieldStyles,
                }}
              /> */}
              
              <TextField
                label="Mobile"
                required
                value={formData.mobile}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, '').slice(0, 10);
                  handleInputChange('mobile', val);
                }}
                fullWidth
                variant="outlined"
                inputProps={{ maxLength: 10, pattern: '[0-9]*', inputMode: 'numeric' }}
                slotProps={{
                  inputLabel: {
                    shrink: true,
                  },
                }}
                InputProps={{
                  sx: fieldStyles,
                }}
              />
              
              {/* Staff Type Dropdown - from staff_filters API */}
              <FormControl fullWidth variant="outlined" error={!!staffTypeError}>
                <InputLabel shrink sx={{ '&.Mui-focused': { color: '#C72030' } }}>
                  Staff Type<span style={{ color: 'var(--color-primary, #da7756)' }}>*</span>
                </InputLabel>
                <MuiSelect
                  value={formData.staffType}
                  onChange={(e) => {
                    handleInputChange('staffType', e.target.value);
                    setStaffTypeError('');
                  }}
                  label={<span>Staff Type<span style={{ color: 'var(--color-primary, #da7756)' }}>*</span></span>}
                  displayEmpty
                  sx={fieldStyles}
                >
                  <MenuItem value="" disabled>
                    {loadingFilters ? "Loading..." : "Select Staff Type"}
                  </MenuItem>
                  {staffFilters?.staff_types?.map((item, index) => (
                    <MenuItem key={`staff-type-${index}`} value={String(item.value)}>
                      {item.label}
                    </MenuItem>
                  ))}
                </MuiSelect>
                {staffTypeError && <FormHelperText>{staffTypeError}</FormHelperText>}
              </FormControl>

              {/* Work Type Dropdown - from staff_filters API */}
              <FormControl fullWidth variant="outlined">
                <InputLabel shrink sx={{ '&.Mui-focused': { color: '#C72030' } }}>
                  Work Type
                </InputLabel>
                <MuiSelect
                  value={formData.workType}
                  onChange={(e) => handleInputChange('workType', e.target.value)}
                  label="Work Type"
                  displayEmpty
                  sx={fieldStyles}
                >
                  <MenuItem value="" disabled>
                    {loadingFilters ? "Loading..." : "Select Work Type"}
                  </MenuItem>
                  {staffFilters?.work_types?.map((item, index) => (
                    <MenuItem key={`work-type-${index}`} value={String(item.value)}>
                      {item.label}
                    </MenuItem>
                  ))}
                </MuiSelect>
              </FormControl>

              {/* Association Type (Function) Dropdown - from staff_filters API */}
              <FormControl fullWidth variant="outlined">
                <InputLabel shrink sx={{ '&.Mui-focused': { color: '#C72030' } }}>
                  Association Type
                </InputLabel>
                <MuiSelect
                  value={formData.associateFunctionId}
                  onChange={(e) => handleInputChange('associateFunctionId', e.target.value)}
                  label="Association Type"
                  displayEmpty
                  sx={fieldStyles}
                >
                  <MenuItem value="" disabled>
                    {loadingFilters ? "Loading..." : "Select Association Type"}
                  </MenuItem>
                  {staffFilters?.functions?.map((item, index) => (
                    <MenuItem key={`function-${index}`} value={String(item.value)}>
                      {item.label}
                    </MenuItem>
                  ))}
                </MuiSelect>
              </FormControl>
              
              <TextField
                label="Staff ID"
                placeholder="Enter Staff ID"
                value={formData.staffId}
                onChange={(e) => handleInputChange('staffId', e.target.value)}
                fullWidth
                variant="outlined"
                slotProps={{
                  inputLabel: {
                    shrink: true,
                  },
                }}
                InputProps={{
                  sx: fieldStyles,
                }}
              />
              
              {/* <TextField
                label="Vendor Name"
                placeholder="Vendor Name"
                value={formData.vendorName}
                onChange={(e) => handleInputChange('vendorName', e.target.value)}
                fullWidth
                variant="outlined"
                slotProps={{
                  inputLabel: {
                    shrink: true,
                  },
                }}
                InputProps={{
                  sx: fieldStyles,
                }}
              /> */}
              
              <TextField
                label="Valid From"
                required
                type="date"
                value={formData.validFrom}
                onChange={(e) => handleInputChange('validFrom', e.target.value)}
                fullWidth
                variant="outlined"
                slotProps={{
                  inputLabel: {
                    shrink: true,
                  },
                }}
                InputProps={{
                  sx: fieldStyles,
                }}
              />
              
              <TextField
                label="Valid Till"
                required
                type="date"
                value={formData.validTill}
                onChange={(e) => handleInputChange('validTill', e.target.value)}
                fullWidth
                variant="outlined"
                slotProps={{
                  inputLabel: {
                    shrink: true,
                  },
                }}
                InputProps={{
                  sx: fieldStyles,
                }}
              />
              
              {/* Status Dropdown - from staff_filters API */}
              <FormControl fullWidth variant="outlined">
                <InputLabel shrink sx={{ '&.Mui-focused': { color: '#C72030' } }}>
                  Active Status
                </InputLabel>
                <MuiSelect
                  value={formData.active}
                  onChange={(e) => handleInputChange('active', e.target.value)}
                  label="Active Status"
                  displayEmpty
                  sx={fieldStyles}
                >
                  <MenuItem value="" disabled>
                    {loadingFilters ? "Loading..." : "Select Status"}
                  </MenuItem>
                  {staffFilters?.statuses?.map((item, index) => (
                    <MenuItem key={`status-${index}`} value={String(item.value)}>
                      {item.label}
                    </MenuItem>
                  ))}
                </MuiSelect>
              </FormControl>
            </div>
          </div>
        </div>

        {/* Section 2: Attachments */}
        <div className="bg-white rounded-2xl border border-[rgba(26,26,24,.09)] overflow-hidden">
          <div className="px-6 pt-[22px]">
            <h2 className="text-sm font-semibold leading-[1.4] text-[#1A1A18] flex items-center">
              <span
                className="w-8 h-8 rounded-full flex items-center justify-center mr-3"
                style={{ backgroundColor: '#F5F4F0' }}
              >
                <Paperclip size={14} color="#1A1A18" />
              </span>
              Add Attachments
            </h2>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label className="text-sm font-medium text-[rgba(26,26,24,.68)] mb-2 block">Profile Picture Upload</Label>
                
                {/* Existing profile image from API */}
                {staff.staff_image_url && !attachments.profilePicture && (
                  <div className="mb-4 p-4 border border-[rgba(26,26,24,.09)] bg-white rounded-xl">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-[#1A1A18]">Current Photo</span>
                    </div>
                    <img
                      src={staff.staff_image_url}
                      alt="Current Profile"
                      className="w-full h-40 object-cover rounded-lg"
                    />
                  </div>
                )}

                {/* New uploaded image preview */}
                {attachments.profilePicture && (
                  <div className="mb-4 p-4 border border-[rgba(26,26,24,.09)] bg-white rounded-xl">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-[#1A1A18]">New Photo</span>
                      <Button
                        type="button"
                        onClick={() => handleFileUpload('profilePicture', null)}
                        variant="ghost"
                        size="sm"
                        className="h-6 text-xs text-[rgba(26,26,24,.55)] hover:text-[#1A1A18] hover:bg-transparent"
                      >
                        Remove
                      </Button>
                    </div>
                    <img
                      src={URL.createObjectURL(attachments.profilePicture)}
                      alt="New Profile"
                      className="w-full h-40 object-cover rounded-lg"
                    />
                  </div>
                )}

                <div className="border-2 border-dashed border-[rgba(26,26,24,.15)] bg-white rounded-xl p-8 text-center hover:border-[rgba(26,26,24,.3)] transition-colors cursor-pointer">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileUpload('profilePicture', e.target.files?.[0] || null)}
                    className="hidden"
                    id="profile-picture-upload"
                  />
                  <label htmlFor="profile-picture-upload" className="cursor-pointer">
                    <div className="mx-auto w-12 h-12 text-gray-400 mb-4">
                      <svg className="w-full h-full" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                    </div>
                    <p className="text-sm text-gray-600">
                      Drag & Drop or <span className="text-[#C72030] cursor-pointer font-medium">Choose File</span>
                    </p>
                    <p className="text-xs text-gray-500 mt-1">PNG, JPG up to 10MB</p>
                  </label>
                </div>
              </div>
              
              <div>
                <Label className="text-sm font-medium text-[rgba(26,26,24,.68)] mb-2 block">Documents Upload</Label>

                {/* Existing documents from API */}
                {staff.documents && staff.documents.length > 0 && (
                  <div className="mb-3">
                    <span className="mb-2 block text-sm font-medium text-[#1A1A18]">Current Documents</span>
                    <div className="flex flex-wrap gap-3">
                      {staff.documents.map((doc, i) => {
                        const url = String(doc.url ?? '');
                        const fileName = decodeURIComponent(url.split('/').pop()?.split('?')[0] || `Document ${i + 1}`);
                        const isImage = /\.(png|jpe?g|gif|webp|bmp|svg)(\?|$)/i.test(url);
                        return isImage ? (
                          <a key={doc.id ?? i} href={url} target="_blank" rel="noopener noreferrer">
                            <img
                              src={url}
                              alt={fileName}
                              className="h-24 w-24 rounded-xl border border-[rgba(26,26,24,.12)] object-cover transition-opacity hover:opacity-80"
                            />
                          </a>
                        ) : (
                          <a
                            key={doc.id ?? i}
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex h-24 w-24 flex-col items-center justify-center gap-2 rounded-xl border border-[rgba(26,26,24,.12)] bg-[#F5F4F0] p-2 text-center transition-opacity hover:opacity-80"
                          >
                            <FileText className="h-6 w-6 text-[rgba(26,26,24,.68)]" />
                            <span className="line-clamp-2 break-all text-[11px] font-medium text-[#1A1A18]">{fileName}</span>
                          </a>
                        );
                      })}
                    </div>
                  </div>
                )}
                <div className="border-2 border-dashed border-[rgba(26,26,24,.15)] bg-white rounded-xl p-8 text-center hover:border-[rgba(26,26,24,.3)] transition-colors cursor-pointer">
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    multiple
                    onChange={(e) => handleDocumentsChange(e.target.files ? Array.from(e.target.files) : [])}
                    className="hidden"
                    id="manuals-upload"
                  />
                  <label htmlFor="manuals-upload" className="cursor-pointer">
                    <div className="mx-auto w-12 h-12 text-gray-400 mb-4">
                      <svg className="w-full h-full" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <p className="text-sm text-gray-600">
                      Drag & Drop or <span className="text-[#C72030] cursor-pointer font-medium">Choose File</span>
                    </p>
                    <p className="text-xs mt-1">
                      {documents.length > 0 ? (
                        <span className="text-[#C72030] font-medium">{documents.length} file(s) selected</span>
                      ) : (
                        <span className="text-gray-500">PDF, DOC up to 10MB</span>
                      )}
                    </p>
                  </label>
                </div>
                {documents.length > 0 && (
                  <ul className="mt-2 space-y-1">
                    {documents.map((file, i) => (
                      <li key={i} className="flex items-center justify-between text-xs text-gray-600 bg-[#F5F4F0] px-3 py-1 rounded-lg">
                        <span className="truncate">{file.name}</span>
                        <button
                          type="button"
                          onClick={() => setDocuments(prev => prev.filter((_, idx) => idx !== i))}
                          className="ml-2 text-[#C72030] hover:text-red-700 font-medium flex-shrink-0"
                        >
                          Remove
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Section 3: Schedule */}
        <div className="bg-white rounded-2xl border border-[rgba(26,26,24,.09)] overflow-hidden">
          <div className="px-6 pt-[22px]">
            <h2 className="text-sm font-semibold leading-[1.4] text-[#1A1A18] flex items-center">
              <span
                className="w-8 h-8 rounded-full flex items-center justify-center mr-3"
                style={{ backgroundColor: '#F5F4F0' }}
              >
                <Clock size={14} color="#1A1A18" />
              </span>
              Schedule Information
            </h2>
          </div>
          <div className="p-6">
            <div className="overflow-x-auto">
              <table className="w-full border border-[rgba(26,26,24,.09)] rounded-xl overflow-hidden">
                <thead>
                  <tr className="bg-[#F5F4F0]">
                    <th className="border border-[rgba(26,26,24,.09)] p-4 text-left text-[13px] font-semibold text-[rgba(26,26,24,.68)]">Day</th>
                    <th className="border border-[rgba(26,26,24,.09)] p-4 text-center text-[13px] font-semibold text-[rgba(26,26,24,.68)]">Start Time</th>
                    <th className="border border-[rgba(26,26,24,.09)] p-4 text-center text-[13px] font-semibold text-[rgba(26,26,24,.68)]">End Time</th>
                  </tr>
                </thead>
                <tbody>
                  {schedule.map((scheduleDay, index) => (
                    <tr key={scheduleDay.day} className="hover:bg-[#FDFDFB]">
                      <td className="border border-[rgba(26,26,24,.09)] p-4">
                        <div className="flex items-center gap-3">
                          <Checkbox
                            aria-label={`Enable ${scheduleDay.day}`}
                            checked={scheduleDay.enabled}
                            onCheckedChange={(c) => handleScheduleChange(index, 'enabled', c === true)}
                          />
                          <span className="capitalize text-[13px] font-semibold text-[rgba(26,26,24,.68)]">{scheduleDay.day}</span>
                        </div>
                      </td>
                      <td className="border border-[rgba(26,26,24,.09)] p-4">
                        <div className="flex gap-2 justify-center">
                          <Select 
                            value={scheduleDay.startHour}
                            onValueChange={(value) => handleScheduleChange(index, 'startHour', value)}
                          >
                            <SelectTrigger className="w-16 h-8 border-[rgba(26,26,24,.12)] rounded-lg">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {generateHourOptions().map(hour => (
                                <SelectItem key={hour} value={hour}>{hour}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <span className="flex items-center text-gray-500">:</span>
                          <Select 
                            value={scheduleDay.startMinute}
                            onValueChange={(value) => handleScheduleChange(index, 'startMinute', value)}
                          >
                            <SelectTrigger className="w-16 h-8 border-[rgba(26,26,24,.12)] rounded-lg">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {generateMinuteOptions().map(minute => (
                                <SelectItem key={minute} value={minute}>{minute}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </td>
                      <td className="border border-[rgba(26,26,24,.09)] p-4">
                        <div className="flex gap-2 justify-center">
                          <Select 
                            value={scheduleDay.endHour}
                            onValueChange={(value) => handleScheduleChange(index, 'endHour', value)}
                          >
                            <SelectTrigger className="w-16 h-8 border-[rgba(26,26,24,.12)] rounded-lg">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {generateHourOptions().map(hour => (
                                <SelectItem key={hour} value={hour}>{hour}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <span className="flex items-center text-gray-500">:</span>
                          <Select 
                            value={scheduleDay.endMinute}
                            onValueChange={(value) => handleScheduleChange(index, 'endMinute', value)}
                          >
                            <SelectTrigger className="w-16 h-8 border-[rgba(26,26,24,.12)] rounded-lg">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {generateMinuteOptions().map(minute => (
                                <SelectItem key={minute} value={minute}>{minute}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end gap-3 pb-8">
          <button
            type="button"
            onClick={handleBack}
            disabled={saving}
            className="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-[rgba(26,26,24,.08)] bg-white px-[22px] text-[13px] font-semibold text-[rgba(26,26,24,.68)] transition-all hover:border-[rgba(26,26,24,.28)] hover:text-[#1A1A18] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-[#1A1A18] bg-[#1A1A18] px-[22px] text-[13px] font-semibold text-white transition-colors hover:bg-[#12100E] disabled:opacity-60"
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                Updating...
              </>
            ) : (
              'Update Staff'
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
